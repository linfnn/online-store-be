const orderModel = require('../models/order')
const orderDetailModel = require('../models/orderDetail')
const statusAPI = require('../constants/constants')
const customerModel = require('../models/customer')
const { default: mongoose } = require('mongoose')
const notFoundOrder = 'Not found any order'

// Lấy danh sách tất cả đơn hàng / đơn hàng của 1 khách hàng
const getAllOrders = async (req, res) => {
    // B1: thu thập dữ liệu
    return await getAllFunc(req, res, false, 'Get all orders successfully', 'Get all orders of customer id successfully')

}

// Lấy danh sách tất cả đơn hàng đã xóa mềm
const getAllOrdersDeleted = async (req, res) => {
    return await getAllFunc(req, res, true, 'Get all deleted orders successfully', 'Get all deleted orders of customer id successfully')
}

// Lấy danh sách đơn hàng theo customer id
const getOrdersByCustomerId = async (req, res, isDeleted) => {
    try {
        const { customerId, _start, _limit } = req.query
        if (customerId !== undefined && !mongoose.Types.ObjectId.isValid(customerId)) {
            statusAPI.badRequestStatus('CustomerId is invalid')
        }
        const customerInfo = await customerModel.findById(customerId).populate('orders')
        const isExistOrders = customerInfo.orders.filter(customer => customer.isDeleted === isDeleted)
        var start = 0
        var limit = 0
        if (!_start) {
            start = 1
        }
        if (!_limit) {
            limit = isExistOrders.length
        }
        if (_start || _limit) {
            start = parseInt(_start)
            limit = parseInt(_limit)
        }
        const detailList = []
        const orderSlice = isExistOrders.slice((start - 1) * limit, start * limit)
        if (orderSlice && orderSlice.length > 0) {
            for (let i = 0; i < orderSlice.length; i++) {
                const detail = await orderModel.findById(orderSlice[i]._id).populate('orderDetails')
                detailList.push(detail)
            }
            const result = orderSlice.map((order, index) => {
                return {
                    _id: order._id,
                    orderDate: order.orderDate,
                    shippedDate: order.shippedDate,
                    cost: order.cost,
                    note: order.note,
                    status: order.status,
                    orderDetails: detailList[index].orderDetails
                }
            })
            statusAPI.successStatus(res, result, 'Get all orders by customer id successfully')
        } else {
            statusAPI.notFoundStatus(res, notFoundOrder)
        }
    } catch (error) {
        statusAPI.errorStatus(res, error)
    }

}


// Hàm hỗ trợ lấy danh sách đơn hàng (tồn tại hoặc đã xóa)
const getAllFunc = async (req, res, isDeleted, message1, message2) => {
    const { customerId, _start, _limit } = req.query
    // B2: validate dữ liệu
    // B3: thực thi model
    try {
        if ((customerId !== undefined || customerId !== '') && !mongoose.Types.ObjectId.isValid(customerId)) {
            statusAPI.badRequestStatus('CustomerId is invalid')
        }
        if (customerId === undefined) {
            const orderList = await orderModel.find().populate('orderDetails')
            const isExistOrders = orderList.filter(order => order.isDeleted === isDeleted)
            if (isExistOrders && isExistOrders.length > 0) {
                statusAPI.successStatus(res, isExistOrders, message1)
            } else {
                statusAPI.notFoundStatus(res, notFoundOrder)
            }
        } else {
            await getOrdersByCustomerId(req, res, isDeleted)
        }
    }
    catch (error) {
        statusAPI.errorStatus(res, error)
    }
}




// Lấy thông tin đơn hàng theo id
const getOrderById = async (req, res) => {
    // B1: thu thập dữ liệu
    let orderId = req.params.orderId
    // B2: validate dữ liệu
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        statusAPI.badRequestStatus(res, 'OrderId is invalid')
    }
    // B3: thực thi model
    try {
        const orderInfo = await orderModel.findById(orderId).populate('orderDetails')
        if (orderInfo) {
            statusAPI.successStatus(res, orderInfo, 'Get order by id successfully')
        } else {
            statusAPI.notFoundStatus(res, notFoundOrder)
        }
    }
    catch (error) {
        statusAPI.errorStatus(res, error)
    }
}
// Tạo mới đơn hàng
const createOrder = async (req, res) => {
    // B1: thu thập dữ liệu
    const {
        customerId,
        orderDate,
        shippedDate,
        note,
        total,
        cost
    } = req.body
    // B2: validate dữ liệu
    // B3: thực thi model
    let vNewOrder = {
        _id: new mongoose.Types.ObjectId(),
        orderDate,
        shippedDate,
        note,
        total,
        cost
    }
    try {
        const createdOrder = await orderModel.create(vNewOrder)
        const updatedCustomerOrder = await customerModel.findByIdAndUpdate(customerId, {
            $push: { orders: createdOrder._id }
        })
        return res.status(201).json({
            statusAPI: 'Create order successfully',
            customer: updatedCustomerOrder,
            data: createdOrder
        })
    }
    catch (error) {
        statusAPI.errorStatus(res, error)
    }
}

// Cập nhật đơn hàng (cập nhật thông thường / xóa mềm / khôi phục đơn hàng)
const updateOrderById = async (req, res) => {
    // B1: thu thập dữ liệu
    let orderId = req.params.orderId
    const {
        shippedDate,
        note,
        status,
        isDeleted
    } = req.body
    // B3: thực thi model
    try {
        // B2: validate dữ liệu
        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            statusAPI.badRequestStatus(res, 'OrderId is invalid')
        }
        // Trường hợp xóa mềm đơn hàng => xóa chi tiết đơn hàng -> đơn hàng 
        if (isDeleted === true) {
            return await softDeletingOrRestore(res, orderId, isDeleted, 'Soft deleting order by id successfully')
        }
        // Trường hợp cập nhật order bình thường
        else if (status && !isDeleted) {
            const vUpdateOrder = {
                shippedDate,
                note,
                status,
                isDeleted
            }
            const updatedOrder = await orderModel.findByIdAndUpdate(orderId, vUpdateOrder)
            if (updatedOrder) {
                statusAPI.successStatus(res, vUpdateOrder, 'Update order by id successfully')
            } else {
                statusAPI.notFoundStatus(res, notFoundOrder)
            }
        }
        // Trường hợp khôi phục đơn hàng 
        else if (!status && isDeleted === false) {
            return await softDeletingOrRestore(res, orderId, isDeleted, 'Restore order by id successfully')
        }

    }
    catch (error) {
        statusAPI.errorStatus(res, error)
    }
}

// Hàm hỗ trợ Xóa / Khôi phục đơn hàng
const softDeletingOrRestore = async (res, orderId, isDeleted, message) => {
    const orderFound = await orderModel.findById(orderId).populate('orderDetails')
    for (let i = 0; i < orderFound.orderDetails.length; i++) {
        await orderDetailModel.findByIdAndUpdate(orderFound.orderDetails[i]._id, { isDeleted })
    }
    const updatedOrder = await orderModel.findByIdAndUpdate(orderId, { isDeleted }).populate('orderDetails')
    if (updatedOrder) {
        statusAPI.successStatus(res, updatedOrder, message)
    } else {
        statusAPI.notFoundStatus(res, notFoundOrder)
    }

}
// Xóa đơn hàng theo id
const deleteOrderById = async (req, res) => {
    // B1: thu thập dữ liệu
    let orderId = req.params.orderId
    let customerId = req.query.customerId
    // B2: validate dữ liệu
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
        statusAPI.badRequestStatus(res, 'OrderId is invalid')
    }
    // B3: thực thi model
    try {
        const orderFound = await orderModel.findById(orderId).populate('orderDetails')
        for (let i = 0; i < orderFound.orderDetails.length; i++) {
            await orderDetailModel.findByIdAndDelete(orderFound.orderDetails[i]._id)
        }
        const deletedOrder = await orderModel.findByIdAndDelete(orderId)
        if (customerId !== undefined) {
            await customerModel.findByIdAndUpdate(customerId, {
                $pull: { orders: orderId }
            })
        }
        if (deletedOrder) {
            statusAPI.successStatus(res, deletedOrder, 'Delete order by id successfully')
        } else {
            statusAPI.notFoundStatus(res, notFoundOrder)
        }
    }
    catch (error) {
        statusAPI.errorStatus(res, error)
    }
}

// Lấy danh sách order có cả thông tin người đặt cho trang admin
const getAllOrdersForAdmin = async (req, res) => {
    try {
        let { _start, _limit } = req.query
        const customerList = await customerModel.find().populate('orders')
        const orderListFound = await orderModel.find().populate('orderDetails')
        const orderDetailList = orderListFound.map(order => order.orderDetails)
        const filterUserHasOrder = customerList.filter(user => user.orders.length > 0)
        const orderList = filterUserHasOrder.map(data => {
            return data.orders.map(order => {
                return {
                    order: {
                        _id: order._id,
                        orderDate: order.orderDate,
                        shippedDate: order.shippedDate,
                        note: order.note,
                        cost: order.cost,
                        total: order.total,
                        isDeleted: order.isDeleted,
                        status: order.status,
                        orderDetails: order.orderDetails.map(detail => orderDetailList.filter(obj => obj._id === detail)[0]),
                    },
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
        const condition = getConditionOrders(_start, _limit, orderList)
        const result = orderList.slice((condition._start - 1) * (condition._limit), (condition._start) * (condition._limit))
        if (result && result.length > 0) {
            statusAPI.successStatus(res, orderList, `Get all orders for admin from ${(condition._start - 1) * (condition._limit)} to ${(condition._start) * (condition._limit)} successfully`)
        }
        else {
            statusAPI.notFoundStatus(res, `${notFoundOrder} from ${(condition._start - 1) * (condition._limit)} to ${(condition._start) * (condition._limit)}`)
        }
    } catch (error) {
        statusAPI.errorStatus(res, error)
    }
}
// Hàm hỗ trợ thu thập điều kiện lọc danh sách sản phẩm
const getConditionOrders = (_start, _limit, orderList) => {
    if (!_start) {
        _start = 1
    }
    if (!_limit) {
        _limit = orderList.length
    }

    if (_start || _limit) {
        parseInt(_start)
        parseInt(_limit)
    }
    return {
        _start,
        _limit
    }
}

module.exports = {
    getAllOrders,
    getOrderById,
    createOrder,
    updateOrderById,
    deleteOrderById,
    getAllOrdersForAdmin,
    getAllOrdersDeleted
}