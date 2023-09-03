const express = require("express");

const productTypeController = require("../controllers/productType");

const productTypeRouter = express.Router();


productTypeRouter.use((req, res, next) => {
    console.log("Request URL productType: ", req.url);
    next();
});

productTypeRouter.get('/', productTypeController.getAllProductTypes)
productTypeRouter.get('/:productTypeId', productTypeController.getProductTypeById)
productTypeRouter.post('/', productTypeController.createProductType)
productTypeRouter.put('/:productTypeId', productTypeController.updateProductTypeById)
productTypeRouter.delete('/:productTypeId', productTypeController.deleteProductTypeById)

module.exports = { productTypeRouter }