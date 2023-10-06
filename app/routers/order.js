const express = require("express");

const orderController = require("../controllers/order");
const { verifyToken, checkUser } = require("../middleware/auth.middleware");

const orderRouter = express.Router();


orderRouter.use((req, res, next) => {
    console.log("Request URL order: ", req.url);
    next();
});

orderRouter.get('/orders', verifyToken, orderController.getAllOrders)
orderRouter.get('/orders/deleted', [verifyToken, checkUser], orderController.getAllOrdersDeleted)
orderRouter.get('/orders/admin', [verifyToken, checkUser], orderController.getAllOrdersForAdmin)
orderRouter.get('/orders/:orderId',verifyToken, orderController.getOrderById)
orderRouter.post('/orders', verifyToken, orderController.createOrder)
orderRouter.put('/orders/:orderId', [verifyToken, checkUser], orderController.updateOrderById)
orderRouter.delete('/orders/:orderId', [verifyToken, checkUser], orderController.deleteOrderById)

module.exports = { orderRouter }