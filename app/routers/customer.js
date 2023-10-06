const express = require("express");

const customerController = require("../controllers/customer");
const { createCustomer, logIn, createAdmin } = require("../controllers/auth");
const { verifyToken, checkDuplicateUser } = require("../middleware/auth.middleware");
const roleModel = require('../models/role')
const status = require('../constants/constants')
const customerRouter = express.Router();


customerRouter.use((req, res, next) => {
    console.log("Request URL customer: ", req.url);
    next();
});

// Lấy danh sách customer/admin tồn tại/đã xóa mềm
customerRouter.get('/customers', customerController.getAllCustomers)
customerRouter.get('/admins', customerController.getAllAdmins)
customerRouter.get('/customers/deleted', customerController.getAllCustomersDeleted)

// Lấy thông tin 1 customer bằng id/ bodyJson(email)
customerRouter.get('/customers/info', customerController.getCustomerByEmailOrPhone)
customerRouter.get('/customers/:customerId', customerController.getCustomerById)

// Đăng nhập, đăng ký, tạo tài khoản user/admin
customerRouter.post('/customers/signup', checkDuplicateUser, createCustomer)
customerRouter.post('/admins/signup', checkDuplicateUser, createAdmin)
customerRouter.post("/customers/login", logIn);
customerRouter.post("/admins/login", logIn);

// Sửa, xóa thông tin customer/admin
customerRouter.put('/customers/:customerId', customerController.updateCustomerById)
customerRouter.delete('/customers/:customerId', customerController.deleteCustomerById)

module.exports = { customerRouter }