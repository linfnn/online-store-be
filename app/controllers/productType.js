const productTypeModel = require('../models/productType')
const productModel = require('../models/product')
const status = require('../constants/constants')
const { default: mongoose } = require('mongoose')
const notFoundProductType = 'Not found any product type'
// Get All Product Type
const getAllProductTypes = async (req, res) => {
    // B1: thu thập dữ liệu
    // B2: validate dữ liệu
    // B3: thực thi model
    try {
        const productTypeList = await productTypeModel.find()
        const isExistProductType = productTypeList.filter(type => type.isDeleted === false)
        if (isExistProductType && isExistProductType.length > 0) {
            status.successStatus(res, isExistProductType, 'Get all product types successfully')
        } else {
            status.notFoundStatus(res, notFoundProductType)
        }
    }
    catch (error) { status.errorStatus(res, error) }
}

// Get All Product Type
const getProductTypeById = async (req, res) => {
    // B1: thu thập dữ liệu
    let productTypeId = req.params.productTypeId
    // B2: validate dữ liệu
    try {
        if (!mongoose.Types.ObjectId.isValid(productTypeId)) {
            status.badRequestStatus(res, 'product type id is invalid')
        }
        // B3: thực thi model
        const productTypeFound = [await productTypeModel.findById(productTypeId)]
        const isExistProductType = productTypeFound.filter(type => type.isDeleted === false)
        if (isExistProductType && isExistProductType.length > 0) {
            status.successStatus(res, isExistProductType, 'Get product type by id successfully')
        } else {
            status.notFoundStatus(res, notFoundProductType)
        }
    } catch (error) {
        status.errorStatus(res, error)
    }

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
const updateProductTypeById = async (req, res) => {
    // B1: thu thập dữ liệu
    const { name, description, isDeleted } = req.body
    let productTypeId = req.params.productTypeId
    // B2: validate dữ liệu
    try {
        if (!mongoose.Types.ObjectId.isValid(productTypeId)) {
            status.badRequestStatus(res, 'product type id is invalid')
        }
        if (isDeleted === true) {
            const isExistProductHasType = await productModel.find({ type: productTypeId })
            if (isExistProductHasType && isExistProductHasType.length > 0) {
                status.badRequestStatus(res, 'Không thể xóa phân loại sản phẩm do còn tồn tại sản phẩm có chứa phân loại này!')
            } else {
                // B3: thực thi model
                const updatedProductType = await productTypeModel.findByIdAndUpdate(productTypeId, { isDeleted })
                if (updatedProductType) {
                    status.successStatus(res, updatedProductType, 'Soft deleting by id successfully')
                } else {
                    status.notFoundStatus(res, notFoundProductType)
                }
            }
        } else if (!isDeleted || isDeleted === false) {
            const updatedProductType = await productTypeModel.findByIdAndUpdate(productTypeId, { name, description, isDeleted })
            if (updatedProductType) {
                status.successStatus(res, updatedProductType, 'Soft deleting by id successfully')
            } else {
                status.notFoundStatus(res, notFoundProductType)
            }
        }
    } catch (error) { status.errorStatus(res, error) }
}
// Xóa phân loại sản phẩm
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