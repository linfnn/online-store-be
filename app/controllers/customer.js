const customerModel = require("../models/customer");
const orderModel = require('../models/order')
const orderDetailModel = require('../models/orderDetail')
const status = require("../constants/constants");
const { default: mongoose } = require("mongoose");
const bcrypt = require("bcrypt");
const notFoundCustomer = "Not found any customer";

// Lấy danh sách user
const getAllCustomers = async (req, res) => {
  // B1: thu thập dữ liệu
  // B2: validate dữ liệu
  // B3: thực thi model
  try {
    const accountList = await customerModel.find().populate('roles')
    filterAccount(accountList, res, 'user', false)
  } catch (error) {
    status.errorStatus(res, error)
  }
}
// Lấy danh sách user đã xoá mềm
const getAllCustomersDeleted = async (req, res) => {
  try {
    const accountList = await customerModel.find().populate('roles')
    filterAccount(accountList, res, 'user', true)
  } catch (error) {
    status.errorStatus(res, error)
  }
}

// Lấy danh sách admin
const getAllAdmins = async (req, res) => {
  // B1: thu thập dữ liệu
  // B2: validate dữ liệu
  // B3: thực thi model
  try {
    const accountList = await customerModel.find().populate('roles')
    filterAccount(accountList, res, 'admin', false)
  } catch (error) {
    status.errorStatus(res, error)
  }
}
// Hàm hỗ trợ lọc tài khoản ( user / admin )
const filterAccount = (accountList, res, roleName, isDeleted) => {
  const customerFound = accountList.filter(account => account.roles.length > 0 && account.roles.filter(role => role.name === roleName).length > 0)
  const isExistCustomers = customerFound.filter(customer => customer.isDeleted === isDeleted)
  // const roleUserList = customerFound.filter(account => account)
  if (isExistCustomers && isExistCustomers.length > 0) {
    return status.successStatus(res, isExistCustomers, `Get all ${roleName}s successfully`);
  } else {
    return status.notFoundStatus(res, notFoundCustomer);
  }
}

// Lấy thông tin khách hàng theo id
const getCustomerById = async (req, res) => {
  // B1: thu thập dữ liệu
  let customerId = req.params.customerId;
  // B2: validate dữ liệu
  try {
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      status.badRequestStatus(res, "customer Id is invalid");
    }
    // B3: thực thi model
    const customerFound = await customerModel.findById(customerId).populate('orders')
    if (customerFound) {
      status.successStatus(res, customerFound, "Get customer by id successfully");
    } else {
      status.notFoundStatus(res, notFoundCustomer);
    }
  } catch (err) { status.errorStatus(res, err) }
};


// Cập nhật thông tin khách hàng (cập nhật thông thường / xóa mềm / khôi phục thông tin khách hàng)
const updateCustomerById = async (req, res) => {
  // B1: thu thập dữ liệu
  let customerId = req.params.customerId;
  const { fullName, email, phone, address, city, country, roles, isDeleted } = req.body;
  // B2: validate dữ liệu
  try {
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      status.badRequestStatus(res, "customer Id is invalid");
    }
    // Trường hợp cần xóa mềm tài khoản
    if (isDeleted === true) {
      return await softDeletingOrRestore(res, customerId, isDeleted, 'Soft deleting customer by id successfully')
    }
    // Trường hợp cập nhật thông tin tài khoản thông thường
    else if (phone && !isDeleted) {
      if (phone && !/(84|0[3|5|7|8|9])+([0-9]{8})\b/g.test(phone)) {
        status.badRequestStatus(
          res,
          "phone must be corrected format"
        );
      }
      if (email && !/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
        status.badRequestStatus(
          res,
          "email must be corrected format"
        );
      }
      // B3: thực thi model
      let vUpdateCustomer = {
        fullName,
        email,
        phone,
        address,
        city,
        country,
        roles,
        isDeleted
      };
      // B3: thực thi model
      const updatedCustomer = await customerModel.findByIdAndUpdate(customerId, vUpdateCustomer)
      const result = await customerModel.findById(customerId)
      if (result) {
        status.successStatus(res, result, "Update customer by id successfully");
      } else {
        status.notFoundStatus(res, notFoundCustomer);
      }
    }
    // Trường hợp khôi phục tài khoản
    else if (!phone && isDeleted === false) {
      return await softDeletingOrRestore(res, customerId, isDeleted, 'Restore customer by id successfully')
    }
  }
  catch (err) { status.errorStatus(res, err) }
};

// Hàm hỗ trợ Xóa mềm hoặc khôi phục tài khoản
const softDeletingOrRestore = async (res, customerId, isDeleted, message) => {
  const orderOfCustomerList = await customerModel.findById(customerId).populate('orders')
  // Xóa mềm / Khôi phục chi tiết đơn hàng => đơn hàng => tài khoản
  for (let i = 0; i < orderOfCustomerList.orders.length; i++) {
    for (let j = 0; j < orderOfCustomerList.orders[i].orderDetails.length; j++) {
      // Xóa / Khôi phục từng đơn hàng chi tiết
      await orderDetailModel.findByIdAndUpdate(orderOfCustomerList.orders[i].orderDetails[j], { isDeleted })
    }
    // 650c3ce71f25eefbb1f57ccc
    // Xóa / Khôi phục đơn hàng
    await orderModel.findByIdAndUpdate(orderOfCustomerList.orders[i]._id, { isDeleted })
  }
  // Xóa / Khôi phục tài khoản
  const updatedCustomer = await customerModel.findByIdAndUpdate(customerId, { isDeleted }).populate('orders')
  if (updatedCustomer) {
    status.successStatus(res, updatedCustomer, message)
  } else {
    status.notFoundStatus(res, notFoundCustomer)
  }
}

// Xóa thông tin khách hàng theo id : xóa đơn hàng chi tiết -> xóa đơn hàng -> xóa khách hàng
const deleteCustomerById = async (req, res) => {
  // B1: thu thập dữ liệu
  let customerId = req.params.customerId
  try {
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      status.badRequestStatus(res, "customer Id is invalid");
    }
    // B3: thực thi model
    const customerData = await customerModel.findById(customerId).populate('orders')
    for (let i = 0; i < customerData.orders.length; i++) {
      for (let j = 0; j < customerData.orders[i].orderDetails.length; j++) {
        // Xóa từng đơn hàng chi tiết
        await orderDetailModel.findByIdAndDelete(customerData.orders[i].orderDetails[j])
      }
      // Xóa đơn hàng
      await orderModel.findByIdAndDelete(customerData.orders[i]._id)
    }
    // Xóa tài khoản
    const deletedCustomer = await customerModel.findByIdAndDelete(customerId)
    if (deletedCustomer) {
      status.successStatus(res, deletedCustomer, 'Delete customers successfully')
    } else {
      status.notFoundStatus(res, notFoundCustomer)
    }
  }
  catch (err) { status.errorStatus(res, err) }
};

// Tìm thông tin khách hàng theo id
const updateOrCreateCustomerByEmail = async (req, res) => {
  const { userInfo } = req.body
  try {
    if (!userInfo.fullName) {
      status.badRequestStatus(res, "Tên người dùng không được để trống");
    }
    if (!userInfo.phone || !/(84|0[3|5|7|8|9])+([0-9]{8})\b/g.test(userInfo.phone)) {
      status.badRequestStatus(
        res,
        "Số điện thoại không được để trống và phải đúng định dạng"
      );
    }
    if (!userInfo.email || !/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(userInfo.email)) {
      status.badRequestStatus(
        res,
        "Email không được để trống và phải đúng định dạng"
      );
    }
    const isExistAccount = await customerModel.findOne({ email: userInfo.email })

    if (isExistAccount) {
      // Check password => true/false
      const isCorrectPassword = bcrypt.compareSync(
        userInfo.password,
        isExistAccount.password
      );
      console.log(isExistAccount.password);
      if (!isCorrectPassword) {
        return res.status(401).json({
          message: "Mật khẩu không đúng",
        });
      } else {
        const updatedUserInfo = {
          fullName: userInfo.fullName,
          email: userInfo.email,
          phone: userInfo.phone,
          password: bcrypt.hashSync(userInfo.password, 8),
          country: userInfo.country,
          city: userInfo.city,
          address: userInfo.address,
          roles: [
            "650b25345d5d6d2c1243485e" //user
          ]
        }
        const updatedAccount = await customerModel.findByIdAndUpdate(isExistAccount._id, updatedUserInfo)
        if (updatedAccount) {
          status.successStatus(res, updatedAccount, 'Update account by email successfully')
        } else {
          status.notFoundStatus(res, status.notFoundStatus)
        }
      }
    } else {
      // status.notFoundStatus(res, 'Không tìm thấy tài khoản với email đã nhập')
      const createAccount = await customerModel.create({
        _id: new mongoose.Types.ObjectId(),
        fullName: userInfo.fullName,
        email: userInfo.email,
        phone: userInfo.phone,
        password: bcrypt.hashSync(userInfo.password, 8),
        country: userInfo.country,
        city: userInfo.city,
        address: userInfo.address,
        roles: [
          "650b25345d5d6d2c1243485e" //user
        ]
      });
      const createdAccount = await customerModel.create(createAccount)
      if (createdAccount) {
        status.successCreateStatus(res, createdAccount, 'Create account successfully')
      } else {
        status.notFoundStatus(res, notFoundCustomer)
      }

    }
  } catch (error) {
    status.errorStatus(res, error)
  }
}

module.exports = {
  getAllCustomers,
  getCustomerById,
  updateCustomerById,
  deleteCustomerById,
  getAllAdmins,
  getAllCustomersDeleted,
  updateOrCreateCustomerByEmail
};
