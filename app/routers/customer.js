const express = require("express");

const customerController = require("../controllers/customer");
const { createCustomer, logIn, createAdmin, adminLogIn, changePass } = require("../controllers/auth");
const { verifyToken, checkDuplicateUser, checkUser } = require("../middleware/auth.middleware");

const customerRouter = express.Router();


customerRouter.use((req, res, next) => {
    console.log("Request URL customer: ", req.url);
    next();
});

// Lấy danh sách customer/admin tồn tại/đã xóa mềm
customerRouter.get('/customers', [verifyToken, checkUser], customerController.getAllCustomers)
customerRouter.get('/admins', [verifyToken, checkUser], customerController.getAllAdmins)
customerRouter.get('/customers/deleted', [verifyToken, checkUser], customerController.getAllCustomersDeleted)

// Lấy thông tin 1 customer bằng id/ bodyJson(email)
customerRouter.use('/customers/info', verifyToken, customerController.updateOrCreateCustomerByEmail)
customerRouter.get('/customers/:customerId', verifyToken, customerController.getCustomerById)

// Đăng nhập, đăng ký, tạo tài khoản user/admin
customerRouter.post('/customers/signup', checkDuplicateUser, createCustomer)
customerRouter.post('/admins/signup', checkDuplicateUser, createAdmin)
customerRouter.post("/customers/login", logIn);
customerRouter.post("/admins/login", adminLogIn);

// Sửa, xóa thông tin customer/admin
customerRouter.put('/customers/:customerId', verifyToken, customerController.updateCustomerById)
customerRouter.put('/customers/password/:customerId', verifyToken, changePass)
customerRouter.delete('/customers/:customerId', [verifyToken, checkUser], customerController.deleteCustomerById)

module.exports = { customerRouter }