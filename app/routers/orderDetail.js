const express = require("express");

const orderDetailController = require("../controllers/orderDetail");
const { verifyToken } = require("../middleware/auth.middleware");

const orderDetailRouter = express.Router();


orderDetailRouter.use((req, res, next) => {
    console.log("Request URL orderDetail: ", req.url);
    next();
});

orderDetailRouter.get('/', orderDetailController.getAllOrderDetails)
orderDetailRouter.get('/:orderDetailId', orderDetailController.getOrderDetailById)
orderDetailRouter.post('/', verifyToken, orderDetailController.createOrderDetail)
orderDetailRouter.put('/:orderDetailId', orderDetailController.updateOrderDetailById)
orderDetailRouter.delete('/:orderDetailId', orderDetailController.deleteOrderDetailById)

module.exports = { orderDetailRouter }