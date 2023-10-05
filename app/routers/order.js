const express = require("express");

const orderController = require("../controllers/order");

const orderRouter = express.Router();


orderRouter.use((req, res, next) => {
    console.log("Request URL order: ", req.url);
    next();
});

orderRouter.get('/orders', orderController.getAllOrders)
orderRouter.get('/orders/deleted', orderController.getAllOrdersDeleted)
orderRouter.get('/orders/admin', orderController.getAllOrdersForAdmin)
orderRouter.get('/orders/:orderId', orderController.getOrderById)
orderRouter.post('/orders', orderController.createOrder)
orderRouter.put('/orders/:orderId', orderController.updateOrderById)
orderRouter.delete('/orders/:orderId', orderController.deleteOrderById)

module.exports = { orderRouter }