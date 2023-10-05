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

customerRouter.get('/customers', customerController.getAllCustomers)
customerRouter.get('/admins', customerController.getAllAdmins)
customerRouter.get('/customers/deleted', customerController.getAllCustomersDeleted)
customerRouter.get('/customers/:customerId', customerController.getCustomerById)
customerRouter.post('/customers/signup', checkDuplicateUser, createCustomer)
customerRouter.post('/admins/signup', checkDuplicateUser, createAdmin)
customerRouter.post("/customers/login", logIn);
customerRouter.post("/admins/login", logIn);
customerRouter.put('/customers/:customerId', customerController.updateCustomerById)
customerRouter.delete('/customers/:customerId', customerController.deleteCustomerById)
customerRouter.get('/roles', async (req, res) => {
    try {
        const roleList = await roleModel.find()
        status.successStatus(res, roleList, 'Get all role successfully')
    } catch (error) {
        status.errorStatus(res, error)
    }
})
module.exports = { customerRouter }