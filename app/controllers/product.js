const productModel = require('../models/product')
const status = require('../constants/constants')
const { default: mongoose } = require('mongoose')
const notFoundProduct = 'Not found any product'

// Lấy thông tin sản phẩm theo id
const getProductById = async (req, res) => {
    // B1: thu thập dữ liệu
    let productId = req.params.productId
    // B2: validate dữ liệu
    try {
        if (!mongoose.Types.ObjectId.isValid(productId)) {
            status.badRequestStatus(res, 'Product Id is invalid')
        }
        // B3: thực thi model
        const productFound = [await productModel.findById(productId)]
        const isExistProduct = productFound.filter(product => product.isDeleted === false)
        if (isExistProduct && isExistProduct.length > 0) {
            status.successStatus(res, isExistProduct, 'Get product by id successfully')
        } else {
            status.notFoundStatus(res, notFoundProduct)
        }
    }
    catch (error) { status.errorStatus(res, error) }
}
//Tạo mới sản phẩm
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
// Cập nhật thông tin sản phẩm theo id
const updateProductById = async (req, res) => {
    // B1: thu thập dữ liệu
    try {
        let productId = req.params.productId
        const {
            name,
            description,
            subDescription,
            type,
            imageUrl,
            buyPrice,
            promotionPrice,
            amount,
            isBestSeller,
            isDeleted
        } = req.body
        // B2: validate dữ liệu
        if (!mongoose.Types.ObjectId.isValid(productId)) {
            status.badRequestStatus(res, 'Product Id is invalid')
        }

        if (type && !mongoose.Types.ObjectId.isValid(type)) {
            status.badRequestStatus(res, 'Type is id required')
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
            amount,
            isBestSeller,
            isDeleted
        }
        // B3: thực thi model
        const updatedProduct = await productModel.findByIdAndUpdate(productId, vUpdateProduct)
        if (updatedProduct) {
            status.successStatus(res, updatedProduct, 'Update product by id successfully')
        } else {
            status.notFoundStatus(res, notFoundProduct)
        }
    }
    catch (err) {
        status.errorStatus(res, err)
    }
}
// Xóa thông tin sản phẩm theo id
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

// Lấy danh sách sản phẩm có điều kiện đi kèm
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
                    condition._priceMax >= product.promotionPrice &&
                    product.isDeleted === false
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
                    condition._priceMax >= product.promotionPrice &&
                    product.isDeleted === false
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

// Hàm hỗ trợ thu thập điều kiện lọc danh sách sản phẩm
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