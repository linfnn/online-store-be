const orderDetailModel = require('../models/orderDetail')
const status = require('../constants/constants')
const orderModel = require('../models/order')
const productModel = require('../models/product')
const { default: mongoose } = require('mongoose')
const notFoundOrderDetail = 'Not found any orderDetail'

// Lấy toàn bộ chi tiết đơn hàng
const getAllOrderDetails = async (req, res) => {
    // B1: thu thập dữ liệu
    const orderId = req.query.orderId
    // B2: validate dữ liệu
    if (orderId !== undefined && !mongoose.Types.ObjectId.isValid(orderId)) {
        status.badRequestStatus('orderId is invalid')
    }
    // B3: thực thi model
    try {
        if (orderId === undefined) {
            const orderDetailList = await orderDetailModel.find()
            if (orderDetailList && orderDetailList.length > 0) {
                status.successStatus(res, orderDetailList, 'Get all orderDetails successfully')
            } else {
                status.notFoundStatus(res, notFoundOrderDetail)
            }
        } else {
            const orderInfo = await orderModel.findById(orderId).populate('orderDetails')
            if (orderInfo && orderInfo.length > 0) {
                status.successStatus(res, orderInfo, 'Get all orderDetails of order successfully')
            } else {
                status.notFoundStatus(res, notFoundOrderDetail)
            }
        }
    }
    catch (error) {
        status.errorStatus(res, error)
    }

}

// Lấy chi tiết đơn hàng theo id
const getOrderDetailById = async (req, res) => {
    // B1: thu thập dữ liệu
    let orderDetailId = req.params.orderDetailId
    // B2: validate dữ liệu
    if (!mongoose.Types.ObjectId.isValid(orderDetailId)) {
        status.badRequestStatus(res, 'orderDetailId is invalid')
    }
    // B3: thực thi model
    try {
        const orderDetailInfo = await orderDetailModel.findById(orderDetailId)
        if (orderDetailInfo) {
            status.successStatus(res, orderDetailInfo, 'Get orderDetail by id successfully')
        } else {
            status.notFoundStatus(res, notFoundOrderDetail)
        }
    }
    catch (error) {
        status.errorStatus(res, error)
    }
}
// Tạo mới chi tiết đơn hàng
const createOrderDetail = async (req, res) => {
    // B1: thu thập dữ liệu
    const {
        orderId,
        productArr
    } = req.body
    // B2: validate dữ liệu
    // B3: thực thi model
    let vNewOrderDetail = productArr.map(product => {
        return {
            _id: new mongoose.Types.ObjectId(),
            product: product.productId,
            quantity: product.quantity
        }
    })
    try {
        const createdOrderDetail = await orderDetailModel.insertMany(vNewOrderDetail)
        const updatedOrderDetail = await orderModel.findByIdAndUpdate(orderId, {
            $push: { orderDetails: { $each: createdOrderDetail.map(detail => detail._id) } }
        })
        for (let i = 0; i < vNewOrderDetail.length; i++) {
            let productId = vNewOrderDetail[i].product
            let productFound = await productModel.findById(productId)
            let amountProduct = productFound.amount
            if (amountProduct < vNewOrderDetail[i].quantity) {
                return status.badRequestStatus(res, `Sản phẩm ${productFound.name} không đủ số lượng để đặt hàng.`)
            } else {
                var updatedProduct = await productModel.findByIdAndUpdate(productId, { amount: amountProduct - vNewOrderDetail[i].quantity })
            }
        }
        return res.status(201).json({
            status: 'Create orderDetail successfully',
            order: updatedOrderDetail,
            data: createdOrderDetail,
            updatedProduct: updatedProduct
        })
    }
    catch (error) {
        status.errorStatus(res, error)
    }
}

// Cập nhật chi tiết đơn hàng
const updateOrderDetailById = async (req, res) => {
    // B1: thu thập dữ liệu
    let orderDetailId = req.params.orderDetailId
    const {
        product,
        quantity,
        isDeleted
    } = req.body
    // B2: validate dữ liệu
    if (!mongoose.Types.ObjectId.isValid(orderDetailId)) {
        status.badRequestStatus(res, 'orderDetailId is invalid')
    }
    // B3: thực thi model
    try {
        let vUpdateOrderDetail = {
            product,
            quantity,
            isDeleted
        }
        const updatedOrderDetail = await orderDetailModel.findByIdAndUpdate(orderDetailId, vUpdateOrderDetail)
        if (updatedOrderDetail) {
            status.successStatus(res, vUpdateOrderDetail, 'Update orderDetail by id successfully')
        } else {
            status.notFoundStatus(res, notFoundOrderDetail)
        }
    }
    catch (error) {
        status.errorStatus(res, error)
    }
}
// Xóa chi tiết đơn hàng theo id
const deleteOrderDetailById = async (req, res) => {
    // B1: thu thập dữ liệu
    let orderDetailId = req.params.orderDetailId
    let orderId = req.query.orderId
    // B2: validate dữ liệu
    if (!mongoose.Types.ObjectId.isValid(orderDetailId)) {
        status.badRequestStatus(res, 'orderDetailId is invalid')
    }
    // B3: thực thi model
    try {
        const deletedOrderDetail = await orderDetailModel.findByIdAndDelete(orderDetailId)
        if (orderId !== undefined) {
            await orderModel.findByIdAndUpdate(orderId, {
                $pull: { orderDetails: orderDetailId }
            })
        }
        if (deletedOrderDetail) {
            status.successStatus(res, deletedOrderDetail, 'Delete orderDetail by id successfully')
        } else {
            status.notFoundStatus(res, notFoundOrderDetail)
        }
    }
    catch (error) {
        status.errorStatus(res, error)
    }
}

module.exports = {
    getAllOrderDetails,
    getOrderDetailById,
    createOrderDetail,
    updateOrderDetailById,
    deleteOrderDetailById
}