const express = require("express");

const productTypeController = require("../controllers/productType");
const { verifyToken, checkUser } = require("../middleware/auth.middleware");

const productTypeRouter = express.Router();


productTypeRouter.use((req, res, next) => {
    console.log("Request URL productType: ", req.url);
    next();
});

productTypeRouter.get('/productTypes', productTypeController.getAllProductTypes)
productTypeRouter.get('/productTypes/deleted', [verifyToken, checkUser], productTypeController.getAllProductTypesDeleted)
productTypeRouter.get('/productTypes/:productTypeId', productTypeController.getProductTypeById)
productTypeRouter.post('/productTypes', [verifyToken, checkUser], productTypeController.createProductType)
productTypeRouter.put('/productTypes/:productTypeId', [verifyToken, checkUser], productTypeController.updateProductTypeById)
productTypeRouter.delete('/productTypes/:productTypeId', [verifyToken, checkUser], productTypeController.deleteProductTypeById)

module.exports = { productTypeRouter }