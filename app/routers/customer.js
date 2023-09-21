const express = require("express");

const customerController = require("../controllers/customer");
const { createCustomer, logIn, createAdmin } = require("../controllers/auth");
const { verifyToken } = require("../middleware/auth.middleware");

const customerRouter = express.Router();


customerRouter.use((req, res, next) => {
    console.log("Request URL customer: ", req.url);
    next();
});

customerRouter.get('/customers', customerController.getAllCustomers)
customerRouter.get('/customers/:customerId', customerController.getCustomerById)
customerRouter.post('/customers/signup', createCustomer)
customerRouter.post('/admins/signup', createAdmin)
customerRouter.post("/customers/login", logIn);
customerRouter.put('/customers/:customerId', customerController.updateCustomerById)
customerRouter.delete('/customers/:customerId', customerController.deleteCustomerById)

module.exports = { customerRouter }