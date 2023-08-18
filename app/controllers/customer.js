const customerModel = require('../models/customer')
const status = require('../constants/constants')
const { default: mongoose } = require('mongoose')
const notFoundCustomer = 'Not found any customer'
// Get All customer phone
const getAllCustomers = (req, res) => {
    // B1: thu thập dữ liệu
    // B2: validate dữ liệu
    // B3: thực thi model
    customerModel.find()
        .then(data => {
            if (data && data.length > 0) {
                status.successStatus(res, data, 'Get all customers successfully')
            } else {
                status.notFoundStatus(res, notFoundCustomer)
            }
        })
        .catch(err => status.errorStatus(res, err))
}

// Get All customer phone
const getCustomerById = (req, res) => {
    // B1: thu thập dữ liệu
    let customerId = req.params.customerId
    // B2: validate dữ liệu
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
        status.badRequestStatus(res, 'customer Id is invalid')
    }
    // B3: thực thi model
    customerModel.findById(customerId)
        .then(data => {
            if (data) {
                status.successStatus(res, data, 'Get customer by id successfully')
            } else {
                status.notFoundStatus(res, notFoundCustomer)
            }
        })
        .catch(err => status.errorStatus(res,err))
}
// Get All customer phone
const createCustomer = (req, res) => {
    // B1: thu thập dữ liệu
    const {
        fullName,
        email,
        phone,
        address,
        city,
        country
    } = req.body
    // B2: validate dữ liệu
    if (!fullName) {
        status.badRequestStatus(res, 'fullName is required')
    }
    if (!phone || !(/(84|0[3|5|7|8|9])+([0-9]{8})\b/g.test(phone))) {
        status.badRequestStatus(res, 'phone is required & must be corrected format')
    }
    if (!email || !(/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email))) {
        status.badRequestStatus(res, 'email is required & must be corrected format')
    }
    // B3: thực thi model
    let vNewCustomer = {
        _id: new mongoose.Types.ObjectId(),
        fullName,
        email,
        phone,
        address,
        city,
        country
    }
    customerModel.create(vNewCustomer)
        .then(data => status.successCreateStatus(res, data, 'Create new customer successfully'))
        .catch(err => status.errorStatus(res,err))
}
// Get All customer phone
const updateCustomerById = (req, res) => {
    // B1: thu thập dữ liệu
    let customerId = req.params.customerId
    const {
        fullName,
        email,
        phone,
        address,
        city,
        country
    } = req.body
    // B2: validate dữ liệu
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
        status.badRequestStatus(res, 'customer Id is invalid')
    }
    if (!fullName) {
        status.badRequestStatus(res, 'fullName is required')
    }
    if (!phone || !(/(84|0[3|5|7|8|9])+([0-9]{8})\b/g.test(phone))) {
        status.badRequestStatus(res, 'phone is required & must be corrected format')
    }
    if (!email || !(/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email))) {
        status.badRequestStatus(res, 'email is required & must be corrected format')
    }
    // B3: thực thi model
    let vUpdateCustomer = {
        fullName,
        email,
        phone,
        address,
        city,
        country
    }
    // B3: thực thi model
    customerModel.findByIdAndUpdate(customerId, vUpdateCustomer)
        .then(data => {
            if (data) {
                status.successStatus(res, data, 'Update customer by id successfully')
            } else {
                status.notFoundStatus(res, notFoundCustomer)
            }
        })
        .catch(err => status.errorStatus(res, err))
}
// Get All customer phone
const deleteCustomerById = (req, res) => {
    // B1: thu thập dữ liệu
    let customerId = req.params.customerId
    // B2: validate dữ liệu
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
        status.badRequestStatus(res, 'customer Id is invalid')
    }
    // B3: thực thi model
    customerModel.findByIdAndDelete(customerId)
        .then(data => {
            if (data) {
                status.successStatus(res, data, 'Delete customer successfully')
            } else {
                status.notFoundStatus(res, notFoundCustomer)
            }
        })
        .catch(err => status.errorStatus(res, err))
}

module.exports = {
    getAllCustomers,
    getCustomerById,
    createCustomer,
    updateCustomerById,
    deleteCustomerById
}