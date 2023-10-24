const customerModel = require("../models/customer");
const roleModel = require('../models/role')
const refreshTokenModel = require("../models/refreshToken");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const status = require("../constants/constants");
const createToken = require("../services/refreshToken.service");
const { default: mongoose } = require("mongoose");

require('dotenv').config()

// API đăng ký
const createCustomer = async (req, res) => {
  //    Tìm role
  try {
    // B2: validate dữ liệu
    if (!req.body.fullName) {
      status.badRequestStatus(res, "Họ tên không được để trống");
    }
    if (!req.body.phone || !/(84|0[3|5|7|8|9])+([0-9]{8})\b/g.test(req.body.phone)) {
      status.badRequestStatus(
        res,
        "Số điện thoại không được để trống và cần đúng định dạng"
      );
    }
    if (!req.body.email || !/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(req.body.email)) {
      status.badRequestStatus(
        res,
        "Email không được để trống và cần đúng định dạng"
      );
    }
    if (!req.body.password && req.body.password.length <= 8) {
      status.badRequestStatus(res, "Mật khẩu không được để trống và phải đúng định dạng")
    }

    const userRole = await roleModel.findOne({
      name: "user"
    })

    const createdUser = await customerModel.create({
      _id: new mongoose.Types.ObjectId(),
      fullName: req.body.fullName,
      email: req.body.email,
      phone: req.body.phone,
      password: bcrypt.hashSync(req.body.password, 8),
      address: req.body.address,
      city: req.body.city,
      country: req.body.country,
      roles: [
        userRole._id
      ]
    });
    status.successStatus(res, createdUser, "Đăng ký thành công");
  } catch (error) {
    status.errorStatus(res, error);
  }
};

const createAdmin = async (req, res) => {
  try {
    // B2: validate dữ liệu
    if (!req.body.fullName) {
      status.badRequestStatus(res, "Họ tên không được để trống");
    }
    if (!req.body.phone || !/(84|0[3|5|7|8|9])+([0-9]{8})\b/g.test(req.body.phone)) {
      status.badRequestStatus(
        res,
        "Số điện thoại không được để trống và cần đúng định dạng"
      );
    }
    if (!req.body.email || !/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(req.body.email)) {
      status.badRequestStatus(
        res,
        "Email không được để trống và cần đúng định dạng"
      );
    }
    if (!req.body.password && req.body.password.length <= 8) {
      status.badRequestStatus(res, "Mật khẩu không được để trống và phải đúng định dạng")
    }


    const userRole = await roleModel.findOne({
      name: "admin"
    })
    const createdAdmin = await customerModel.create({
      _id: new mongoose.Types.ObjectId(),
      fullName: req.body.fullName,
      email: req.body.email,
      phone: req.body.phone,
      password: bcrypt.hashSync(req.body.password, 8),
      roles: [
        userRole._id
      ]
    });
    status.successStatus(res, createdAdmin, "Đăng ký thành công");

  } catch (error) {
    status.errorStatus(res, error);
  }
}

// API đăng nhập
const logIn = async (req, res) => {
  try {
    // Tìm trong userModel bằng email
    const isExistUser = await customerModel.findOne({
      email: req.body.email,
    });
    if (!isExistUser) {
      status.notFoundStatus(res, "Email chưa được đăng ký");
    }

    // Check password => true/false
    const isCorrectPassword = bcrypt.compareSync(
      req.body.password,
      isExistUser.password
    );
    if (!isCorrectPassword) {
      return res.status(401).json({
        message: "Mật khẩu không đúng",
      });
    }
    // tạo token
    const secretKey = process.env.JWT_SECRET;
    const token = jwt.sign({ id: isExistUser._id }, secretKey, {
      algorithm: "HS256",
      allowInsecureKeySizes: true,
      expiresIn: 86400, // 1 ngày
    });
    // Tạo thêm refreshToken
    const refreshToken = await createToken(isExistUser);

    status.successStatus(
      res,
      {
        accessToken: token,
        refreshToken: refreshToken,
        account: isExistUser,
      },
      "Đăng nhập thành công"
    );
  } catch (error) {
    status.errorStatus(res, error);
  }
};

// API sửa password
const changePass = async (req, res) => {
  try {
    const customerId = req.params.customerId
    const { oldPass, newPass } = req.body
    // Tìm trong userModel bằng email
    const isExistUser = await customerModel.findById(customerId)
    // Check password => true/false
    const isCorrectPassword = bcrypt.compareSync(
      oldPass,
      isExistUser.password
    );
    if (!isCorrectPassword) {
      return res.status(401).json({
        message: "Mật khẩu không đúng",
      });
    } else {
      const changedPass = await customerModel.findByIdAndUpdate(customerId, { password: bcrypt.hashSync(newPass, 8) })
      if (changedPass) {
        status.successStatus(res, changedPass, 'Cập nhật mật khẩu thành công')
      } else {
        status.notFoundStatus(res, 'Cập nhật mật khẩu không thành công')
      }
    }

  } catch (error) {
    status.errorStatus(res, error)
  }
}

// Api đăng nhập dành cho admin
const adminLogIn = async (req, res) => {
  try {
    // Tìm trong userModel bằng email
    const isExistUser = await customerModel.findOne({
      email: req.body.email,
    }).populate('roles')
    if (!isExistUser) {
      status.notFoundStatus(res, "Email chưa được đăng ký");
    }
    // Check password => true/false
    const isCorrectPassword = bcrypt.compareSync(
      req.body.password,
      isExistUser.password
    );
    if (!isCorrectPassword) {
      return res.status(401).json({
        message: "Mật khẩu không đúng",
      });
    }
    if (isExistUser.roles.filter(role => role.name === 'admin').length === 0) {
      return res.status(401).json({
        message: "Bạn không có quyền truy cập hệ thống dành cho admin",
      });
    }

    // tạo token
    const secretKey = process.env.JWT_SECRET;
    const token = jwt.sign({ id: isExistUser._id }, secretKey, {
      algorithm: "HS256",
      allowInsecureKeySizes: true,
      expiresIn: 86400, // 1 ngày
    });
    // Tạo thêm refreshToken
    const refreshToken = await createToken(isExistUser);

    status.successStatus(
      res,
      {
        accessToken: token,
        refreshToken: refreshToken,
        account: isExistUser,
      },
      'Đăng nhập thành công'
    );
  } catch (error) {
    status.errorStatus(res, error);
  }
}

// API tạo 1 refreshToken
const refreshToken = async (req, res) => {
  const { refreshToken } = req.body;
  if (refreshToken == null) {
    status.tokenStatus(res, "Refreshtoken is required");
  }
  try {
    console.log(Number(process.env.JWT_EXPIRATION));
    const refreshTokenObj = await refreshTokenModel.findOne({
      token: refreshToken,
    });
    if (!refreshTokenObj) {
      status.tokenStatus(res, "Not found any refresh token");
    }
    if (refreshTokenObj.expiredDate.getTime() < new Date().getTime()) {
      // Refresh token đã hết hạn
      await refreshTokenModel.findByIdAndRemove(refreshTokenObj._id);

      return res.status(403).json({
        message: "Refresh token was expired!",
      });
    }
    const secretKey = process.env.JWT_SECRET;
    const newAccessToken = jwt.sign({ id: refreshTokenObj.user }, secretKey, {
      algorithm: "HS256",
      allowInsecureKeySizes: true,
      expiresIn: Number(process.env.JWT_EXPIRATION), // 1 ngày
    });
    status.successStatus(res, {
      accessToken: newAccessToken,
      refreshToken: refreshTokenObj.token,
    });
  } catch (error) {
    status.errorStatus(res, error);
  }
};
module.exports = {
  createCustomer,
  createAdmin,
  logIn,
  adminLogIn,
  refreshToken,
  changePass
};
