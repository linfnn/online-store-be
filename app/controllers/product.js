const productModel = require('../models/product')
const status = require('../constants/constants')
const { default: mongoose } = require('mongoose')
const notFoundProduct = 'Not found any product'
// Get All Product
// const getAllProducts = (req, res) => {
//     // B1: thu thập dữ liệu
//     // B2: validate dữ liệu
//     // B3: thực thi model
//     productModel.find()
//         .then(data => {
//             if (data && data.length > 0) {
//                 status.successStatus(res, data, 'Get all products successfully')
//             } else {
//                 status.notFoundStatus(res, notFoundProduct)
//             }
//         })
//         .catch(err => status.errorStatus(res, err))
// }

// Get  Product By id
const getProductById = (req, res) => {
    // B1: thu thập dữ liệu
    let productId = req.params.productId
    // B2: validate dữ liệu
    if (!mongoose.Types.ObjectId.isValid(productId)) {
        status.badRequestStatus(res, 'Product Id is invalid')
    }
    // B3: thực thi model
    productModel.findById(productId)
        .then(data => {
            if (data) {
                status.successStatus(res, data, 'Get product by id successfully')
            } else {
                status.notFoundStatus(res, notFoundProduct)
            }
        })
        .catch(err => status.errorStatus(res, err))
}
//Create new Product
const createProduct = (req, res) => {
    // B1: thu thập dữ liệu
    const {
        name,
        description,
        subDescription,
        type,
        imageUrl,
        buyPrice,
        promotionPrice,
        amount
    } = req.body
    // B2: validate dữ liệu
    if (!name) {
        status.badRequestStatus(res, 'Name is required')
    }
    if (!type && !mongoose.Types.ObjectId.isValid(type)) {
        status.badRequestStatus(res, 'Type is required id')
    }
    if (!imageUrl) {
        status.badRequestStatus(res, 'ImageURL is required')
    }
    if (!buyPrice) {
        status.badRequestStatus(res, 'buyPrice is required')
    }
    if (!promotionPrice) {
        status.badRequestStatus(res, 'PromotionPrice is required')
    }
    if (!amount && amount < 0) {
        status.badRequestStatus(res, 'Amount is number bigger than 0')
    }
    // B3: thực thi model
    let vNewProduct = {
        _id: new mongoose.Types.ObjectId(),
        name,
        description,
        subDescription,
        type,
        imageUrl,
        buyPrice,
        promotionPrice,
        amount
    }
    productModel.create(vNewProduct)
        .then(data => status.successCreateStatus(res, data, 'Create new product successfully'))
        .catch(err => status.errorStatus(res, err))
}
// Update product
const updateProductById = (req, res) => {
    // B1: thu thập dữ liệu
    let productId = req.params.productId
    const {
        name,
        description,
        subDescription,
        type,
        imageUrl,
        buyPrice,
        promotionPrice,
        amount
    } = req.body
    // B2: validate dữ liệu
    if (!mongoose.Types.ObjectId.isValid(productId)) {
        status.badRequestStatus(res, 'Product Id is invalid')
    }
    if (!name) {
        status.badRequestStatus(res, 'Name is required')
    }
    if (!type && !mongoose.Types.ObjectId.isValid(type)) {
        status.badRequestStatus(res, 'Type is required id')
    }
    if (!imageUrl) {
        status.badRequestStatus(res, 'ImageURL is required')
    }
    if (!buyPrice) {
        status.badRequestStatus(res, 'buyPrice is required')
    }
    if (!promotionPrice) {
        status.badRequestStatus(res, 'PromotionPrice is required')
    }
    if (!amount || amount < 0) {
        status.badRequestStatus(res, 'Amount is number bigger than 0')
    }
    // B3: thực thi model
    let vUpdateProduct = {
        name,
        description,
        subDescription,
        type,
        imageUrl,
        buyPrice,
        promotionPrice,
        amount
    }
    // B3: thực thi model
    productModel.findByIdAndUpdate(productId, vUpdateProduct)
        .then(data => {
            if (data) {
                status.successStatus(res, data, 'Update product by id successfully')
            } else {
                status.notFoundStatus(res, notFoundProduct)
            }
        })
        .catch(err => status.errorStatus(res, err))
}
// Delete product
const deleteProductById = (req, res) => {
    // B1: thu thập dữ liệu
    let productId = req.params.productId
    // B2: validate dữ liệu
    if (!mongoose.Types.ObjectId.isValid(productId)) {
        status.badRequestStatus(res, 'Product Id is invalid')
    }
    // B3: thực thi model
    productModel.findByIdAndDelete(productId)
        .then(data => {
            if (data) {
                status.successStatus(res, data, 'Delete product successfully')
            } else {
                status.notFoundStatus(res, notFoundProduct)
            }
        })
        .catch(err => status.errorStatus(res, err))
}

// Get product with product type
const getAllProductsWithCondition = async (req, res) => {
    try {
        let { productType, _start, _limit, _priceMin, _priceMax } = req.query
        const condition = getConditionProducts(_start, _limit, _priceMin, _priceMax, await productModel.find())
        // Nếu productType không được truyền
        if (!productType || productType === undefined) {
            const productFound = await productModel
                .find()
                .skip(condition._start)
                .limit(condition._limit)

            const productList = productFound.filter(product => {
                return (
                    condition._priceMin <= product.promotionPrice &&
                    condition._priceMax >= product.promotionPrice
                )
            })
            status.successStatus(res, productList, 'Get all products successfully')
        }
        // Nếu productType được truyền 
        else {
            const productFound = await productModel
                .find({ type: productType })
                .skip(condition._start)
                .limit(condition._limit)

            const productList = productFound.filter(product => {
                return (
                    condition._priceMin <= product.promotionPrice &&
                    condition._priceMax >= product.promotionPrice
                )
            })
            if (productList && productList.length > 0) {
                status.successStatus(res, productList, 'Get all products by product type id successfully')
            } else {
                status.notFoundStatus(res, 'Not found any product by product type id')
            }
        }
    }
    catch (error) {
        status.errorStatus(res, error)
    }
}

const getConditionProducts = (_start, _limit, _priceMin, _priceMax, productList) => {
    if (!_start) {
        _start = 0
    }
    if (!_limit) {
        _limit = productList.length
    }
    if (!_priceMin) {
        _priceMin = 0
    }
    if (!_priceMax) {
        var priceMax = 0
        for (let i = 0; i < productList.length; i++) {
            if (productList[i].promotionPrice > priceMax) {
                priceMax = productList[i].promotionPrice
            }
        }
        _priceMax = priceMax
    }

    if (_start || _limit || _priceMin || _priceMax) {
        parseInt(_start)
        parseInt(_limit)
        parseInt(_priceMin)
        parseInt(_priceMax)
    }
    return {
        _start,
        _limit,
        _priceMin,
        _priceMax
    }
}




module.exports = {
    // getAllProducts,
    getProductById,
    createProduct,
    updateProductById,
    deleteProductById,
    getAllProductsWithCondition,
}