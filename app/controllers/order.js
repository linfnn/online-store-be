const orderModel = require('../models/order')
const status = require('../constants/constants')
const customerModel = require('../models/customer')
const { default: mongoose } = require('mongoose')
const notFoundOrder = 'Not found any order'

// Get All Product Type
const getAllOrders = async (req, res) => {
    // B1: thu thập dữ liệu
    const customerId = req.query.customerId
    // B2: validate dữ liệu
    if (customerId !== undefined && !mongoose.Types.ObjectId.isValid(customerId)) {
        status.badRequestStatus('CustomerId is invalid')
    }
    // B3: thực thi model
    try {
        if (customerId === undefined) {
            const orderList = await orderModel.find()
            const isExistOrders = orderList.filter(order => order.isDeleted === false)
            if (isExistOrders && isExistOrders.length > 0) {
                status.successStatus(res, isExistOrders, 'Get all orders successfully')
            } else {
                status.notFoundStatus(res, notFoundOrder)
            }
        } else {
            const customerInfo = await customerModel.findById(customerId).populate('orders')
            const isExistOrders = customerInfo.orders.filter(customer => customer.isDeleted === false)
            if (isExistOrders && isExistOrders.length > 0) {
                status.successStatus(res, isExistOrders, 'Get all orders of customer id successfully')
            } else {
                status.notFoundStatus(res, notFoundOrder)
            }
        }
    }
    catch (error) {
        status.errorStatus(res, error)
    }

}

// Get All Product Type
const getOrderById = async (req, res) => {
    // B1: thu thập dữ liệu
    let orderId = req.params.orderId
    // B2: validate dữ liệu
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        status.badRequestStatus(res, 'OrderId is invalid')
    }
    // B3: thực thi model
    try {
        const orderInfo = [await orderModel.findById(orderId).populate('orderDetails')]
        const isExistOrder = orderInfo.filter(order => order.isDeleted === false)
        if (isExistOrder && isExistOrder.length > 0) {
            status.successStatus(res, orderInfo, 'Get order by id successfully')
        } else {
            status.notFoundStatus(res, notFoundOrder)
        }
    }
    catch (error) {
        status.errorStatus(res, error)
    }
}
// Get All Product Type
const createOrder = async (req, res) => {
    // B1: thu thập dữ liệu
    const {
        customerId,
        orderDate,
        shippedDate,
        note,
        cost
    } = req.body
    // B2: validate dữ liệu
    // B3: thực thi model
    let vNewOrder = {
        _id: new mongoose.Types.ObjectId(),
        orderDate,
        shippedDate,
        note,
        cost
    }
    try {
        const createdOrder = await orderModel.create(vNewOrder)
        const updatedCustomerOrder = await customerModel.findByIdAndUpdate(customerId, {
            $push: { orders: createdOrder._id }
        })
        return res.status(201).json({
            status: 'Create order successfully',
            customer: updatedCustomerOrder,
            data: createdOrder
        })
    }
    catch (error) {
        status.errorStatus(res, error)
    }
}

// Get All Product Type
const updateOrderById = async (req, res) => {
    // B1: thu thập dữ liệu
    let orderId = req.params.orderId
    const {
        orderDate,
        shippedDate,
        note,
        cost,
        isDeleted
    } = req.body
    // B2: validate dữ liệu
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        status.badRequestStatus(res, 'OrderId is invalid')
    }
    // B3: thực thi model
    try {
        let vUpdateOrder = {
            orderDate,
            shippedDate,
            note,
            cost,
            isDeleted
        }
        const updatedOrder = await orderModel.findByIdAndUpdate(orderId, vUpdateOrder)
        if (updatedOrder) {
            status.successStatus(res, vUpdateOrder, 'Update order by id successfully')
        } else {
            status.notFoundStatus(res, notFoundOrder)
        }
    }
    catch (error) {
        status.errorStatus(res, error)
    }
}
// Get All Product Type
const deleteOrderById = async (req, res) => {
    // B1: thu thập dữ liệu
    let orderId = req.params.orderId
    let customerId = req.query.customerId
    // B2: validate dữ liệu
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        status.badRequestStatus(res, 'OrderId is invalid')
    }
    // B3: thực thi model
    try {
        const deletedOrder = await orderModel.findByIdAndDelete(orderId)
        if (customerId !== undefined) {
            await customerModel.findByIdAndUpdate(customerId, {
                $pull: { orders: orderId }
            })
        }
        if (deletedOrder) {
            status.successStatus(res, deletedOrder, 'Delete order by id successfully')
        } else {
            status.notFoundStatus(res, notFoundOrder)
        }
    }
    catch (error) {
        status.errorStatus(res, error)
    }
}

const getAllOrdersForAdmin = async (req, res) => {
    try {
        const customerList = await customerModel.find().populate('orders')
        const filterUserHasOrder = customerList.filter(user => user.orders.length > 0)

        const orderList = filterUserHasOrder.map(data => {
            return data.orders.map(order => {
                return {
                    order,
                    userInfo: {
                        fullName: data.fullName,
                        email: data.email,
                        address: data.address,
                        phone: data.phone,
                        country: data.country,
                        city: data.city
                    }
                }
            })
        }).flat()

        status.successStatus(res, orderList, `Get all orders for admin successfully`)
    } catch (error) {
        status.errorStatus(res, error)
    }
}

module.exports = {
    getAllOrders,
    getOrderById,
    createOrder,
    updateOrderById,
    deleteOrderById,
    getAllOrdersForAdmin
}