const express = require("express");

const customerController = require("../controllers/customer");
const { createCustomer, logIn } = require("../controllers/auth");
const { verifyToken } = require("../middleware/auth.middleware");

const customerRouter = express.Router();


customerRouter.use((req, res, next) => {
    console.log("Request URL customer: ", req.url);
    next();
});

customerRouter.get('/', customerController.getAllCustomers)
customerRouter.get('/:customerId', customerController.getCustomerById)
customerRouter.post('/signup', createCustomer)
customerRouter.post("/login",logIn);
customerRouter.put('/:customerId', customerController.updateCustomerById)
customerRouter.delete('/:customerId', customerController.deleteCustomerById)

module.exports = { customerRouter }