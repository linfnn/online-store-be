const customerModel = require("../models/customer");

const status = require("../constants/constants");
const jwt = require("jsonwebtoken");

// Giải mã token
const verifyToken = async (req, res, next) => {
  try {
    console.log("verify token...");
    let token = req.headers["x-access-token"];
    console.log(token);
    if (!token) {
      return res.status(401).send({
        message: "Không tìm thấy x-access-token!",
      });
    }

    // check expiredToken
    const decodedToken = await jwt.decode(token);
    console.log(decodedToken);
    const accessTokenExpireTime = (await decodedToken.exp) * 1000;
    const timeNow = new Date();
    if (accessTokenExpireTime < timeNow) {
      return res.status(401).send({
        message: "AccessToken Expired",
      });
    }

    const secretKey = process.env.JWT_SECRET;
    const verified = await jwt.verify(token, secretKey);
    console.log(verified);
    if (!verified) {
      return res.status(401).send({
        message: "x-access-token không hợp lệ!",
      });
    } else {
      const user = await customerModel.findById(verified.id).populate("roles");
      console.log(user);
      req.user = user;
      next();
    }
  } catch (error) {
    status.errorStatus(res, error);
  }
};

// Check user có quyền admin không
const checkUser = async (req, res, next) => {
  console.log("check user...");
  const userRoles = req.user.roles;
  console.log(userRoles);
  if (userRoles) {
    for (let i = 0; i < userRoles.length; i++) {
      if (userRoles[i].name == "admin") {
        console.log("Authorized!");
        next();
        return;
      } else {
        console.log("Unauthorized");
        return res.status(401).json({
          message: "Bạn không có quyền truy cập",
        });
      }
    }
  }
};
const checkDuplicateUser = async (req, res, next) => {
  try {
    const isExistEmail = await customerModel.findOne({
      email: req.body.email
    })
    if (isExistEmail) {
      status.badRequestStatus(res, 'Email đã được đăng ký')
    }
    const isExistPhone = await customerModel.findOne({
      phone: req.body.phone
    })
    if (isExistPhone) {
      status.badRequestStatus(res, 'Số điện thoại đã được đăng ký')
    }
    next()
  } catch (error) {
    status.errorStatus(res, error);
  }
}

module.exports = {
  verifyToken,
  checkUser,
  checkDuplicateUser
};
