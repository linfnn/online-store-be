const express = require("express");

const orderController = require("../controllers/order");

const orderRouter = express.Router();


orderRouter.use((req, res, next) => {
    console.log("Request URL order: ", req.url);
    next();
});

orderRouter.get('/', orderController.getAllOrders)
orderRouter.get('/:orderId', orderController.getOrderById)
orderRouter.post('/', orderController.createOrder)
orderRouter.put('/:orderId', orderController.updateOrderById)
orderRouter.delete('/:orderId', orderController.deleteOrderById)

module.exports = { orderRouter }