const express = require("express");

const productTypeController = require("../controllers/productType");

const productTypeRouter = express.Router();


productTypeRouter.use((req, res, next) => {
    console.log("Request URL productType: ", req.url);
    next();
});

productTypeRouter.get('/productTypes', productTypeController.getAllProductTypes)
productTypeRouter.get('/productTypes/deleted',productTypeController.getAllProductTypesDeleted)
productTypeRouter.get('/productTypes/:productTypeId', productTypeController.getProductTypeById)
productTypeRouter.post('/productTypes', productTypeController.createProductType)
productTypeRouter.put('/productTypes/:productTypeId', productTypeController.updateProductTypeById)
productTypeRouter.delete('/productTypes/:productTypeId', productTypeController.deleteProductTypeById)

module.exports = { productTypeRouter }