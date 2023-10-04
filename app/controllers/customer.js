const customerModel = require("../models/customer");
const status = require("../constants/constants");
const { default: mongoose } = require("mongoose");
const notFoundCustomer = "Not found any customer";
// Get All customer phone
const getAllCustomers = async (req, res) => {
  // B1: thu thập dữ liệu
  // B2: validate dữ liệu
  // B3: thực thi model
  try {
    const accountList = await customerModel.find().populate('roles')
    filterAccount(accountList, res, 'user')
  } catch (error) {
    status.errorStatus(res, error)
  }
}

const getAllAdmins = async (req, res) => {
  // B1: thu thập dữ liệu
  // B2: validate dữ liệu
  // B3: thực thi model
  try {
    const accountList = await customerModel.find().populate('roles')
    filterAccount(accountList, res, 'admin')
  } catch (error) {
    status.errorStatus(res, error)
  }
}
const filterAccount = (accountList, res, roleName) => {
  const customerFound = accountList.filter(account => account.roles.length > 0 && account.roles.filter(role => role.name === roleName).length > 0)
  const isExistCustomers = customerFound.filter(customer => customer.isDeleted === false)
  // const roleUserList = customerFound.filter(account => account)
  if (isExistCustomers && isExistCustomers.length > 0) {
    return status.successStatus(res, isExistCustomers, `Get all ${roleName}s successfully`);
  } else {
    return status.notFoundStatus(res, notFoundCustomer);
  }
}

// Get All customer phone
const getCustomerById = async (req, res) => {
  // B1: thu thập dữ liệu
  let customerId = req.params.customerId;
  // B2: validate dữ liệu
  try {
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      status.badRequestStatus(res, "customer Id is invalid");
    }
    // B3: thực thi model
    const customerFound = await customerModel.findById(customerId)
    const isExistCustomer = customerFound.filter(customer => customer.isDeleted === false)
    if (isExistCustomer && isExistCustomer.length > 0) {
      status.successStatus(res, isExistCustomer, "Get customer by id successfully");
    } else {
      status.notFoundStatus(res, notFoundCustomer);
    }
  } catch (err) { status.errorStatus(res, err) }
};


// Get All customer phone
const updateCustomerById = (req, res) => {
  // B1: thu thập dữ liệu
  let customerId = req.params.customerId;
  const { fullName, email, phone, address, city, country, roles, isDeleted } = req.body;
  // B2: validate dữ liệu
  if (!mongoose.Types.ObjectId.isValid(customerId)) {
    status.badRequestStatus(res, "customer Id is invalid");
  }
  if (!fullName) {
    status.badRequestStatus(res, "fullName is required");
  }
  if (!phone || !/(84|0[3|5|7|8|9])+([0-9]{8})\b/g.test(phone)) {
    status.badRequestStatus(
      res,
      "phone is required & must be corrected format"
    );
  }
  if (!email || !/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
    status.badRequestStatus(
      res,
      "email is required & must be corrected format"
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
  customerModel
    .findByIdAndUpdate(customerId, vUpdateCustomer)
    .then((data) => {
      if (data) {
        status.successStatus(res, data, "Update customer by id successfully");
      } else {
        status.notFoundStatus(res, notFoundCustomer);
      }
    })
    .catch((err) => status.errorStatus(res, err));
};
// Xóa thông tin khách hàng theo id
const deleteCustomerById = (req, res) => {
  // B1: thu thập dữ liệu
  let customerId = req.params.customerId;
  // B2: validate dữ liệu
  if (!mongoose.Types.ObjectId.isValid(customerId)) {
    status.badRequestStatus(res, "customer Id is invalid");
  }
  // B3: thực thi model
  customerModel
    .findByIdAndDelete(customerId)
    .then((data) => {
      if (data) {
        status.successStatus(res, data, "Delete customer successfully");
      } else {
        status.notFoundStatus(res, notFoundCustomer);
      }
    })
    .catch((err) => status.errorStatus(res, err));
};

module.exports = {
  getAllCustomers,
  getCustomerById,
  updateCustomerById,
  deleteCustomerById,
  getAllAdmins
};
