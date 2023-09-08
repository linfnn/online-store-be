const productTypeModel = require('../models/productType')
const status = require('../constants/constants')
const { default: mongoose } = require('mongoose')
const notFoundProductType = 'Not found any product type'
// Get All Product Type
const getAllProductTypes = (req, res) => {
    // B1: thu thập dữ liệu
    // B2: validate dữ liệu
    // B3: thực thi model
    productTypeModel.find()
        .then(data => {
            if (data && data.length > 0) {
                status.successStatus(res, data, 'Get all product types successfully')
            } else {
                status.notFoundStatus(res, notFoundProductType)
            }
        })
        .catch(error => status.errorStatus(res, error))
}

// Get All Product Type
const getProductTypeById = (req, res) => {
    // B1: thu thập dữ liệu
    let productTypeId = req.params.productTypeId
    // B2: validate dữ liệu
    if (!mongoose.Types.ObjectId.isValid(productTypeId)) {
        status.badRequestStatus(res, 'product type id is invalid')
    }
    // B3: thực thi model
    productTypeModel.findById(productTypeId)
        .then(data => {
            if (data) {
                status.successStatus(res, data, 'Get product type by id successfully')
            } else {
                status.notFoundStatus(res, notFoundProductType)
            }
        })
        .catch(error => status.errorStatus(res, error))
}
// Get All Product Type
const createProductType = (req, res) => {
    // B1: thu thập dữ liệu
    const { name, description } = req.body
    // B2: validate dữ liệu
    if (!name) {
        status.badRequestStatus(res, 'Name is required')
    }
    // B3: thực thi model
    let vNewProductType = {
        _id: new mongoose.Types.ObjectId(),
        name,
        description
    }
    productTypeModel.create(vNewProductType)
        .then(data => status.successCreateStatus(res, data, 'Create new product type successfully'))
        .catch(error => status.errorStatus(res, error))
}
// Get All Product Type
const updateProductTypeById = (req, res) => {
    // B1: thu thập dữ liệu
    const { name, description } = req.body
    let productTypeId = req.params.productTypeId
    // B2: validate dữ liệu
    if (!mongoose.Types.ObjectId.isValid(productTypeId)) {
        status.badRequestStatus(res, 'product type id is invalid')
    }
    if (!name) {
        status.badRequestStatus(res, 'Name is required')
    }
    let updateProductType = { name, description }
    // B3: thực thi model
    productTypeModel.findByIdAndUpdate(productTypeId, updateProductType)
        .then(data => {
            if (data) {
                status.successStatus(res, data, 'Update product type by id successfully')
            } else {
                status.notFoundStatus(res, notFoundProductType)
            }
        })
        .catch(error => status.errorStatus(res, error))
}
// Get All Product Type
const deleteProductTypeById = (req, res) => {
    // B1: thu thập dữ liệu
    let productTypeId = req.params.productTypeId
    // B2: validate dữ liệu
    if (!mongoose.Types.ObjectId.isValid(productTypeId)) {
        status.badRequestStatus(res, 'product type id is invalid')
    }
    // B3: thực thi model
    productTypeModel.findByIdAndDelete(productTypeId)
        .then(data => {
            if (data) {
                status.successStatus(res, data, 'Delete product type by id successfully')
            } else {
                status.notFoundStatus(res, notFoundProductType)
            }
        })
        .catch(err => status.errorStatus(res, err))
}

module.exports = {
    getAllProductTypes,
    getProductTypeById,
    createProductType,
    updateProductTypeById,
    deleteProductTypeById
}