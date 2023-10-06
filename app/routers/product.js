const express = require("express");

const productController = require("../controllers/product");
const { checkUser, verifyToken } = require("../middleware/auth.middleware");

const productRouter = express.Router();


productRouter.use((req, res, next) => {
    console.log("Request URL product: ", req.url);
    next();
});

productRouter.get('/products', productController.getAllProductsWithCondition)
productRouter.get('/products/:productId', productController.getProductById)
productRouter.post('/products', [verifyToken, checkUser], productController.createProduct)
productRouter.put('/products/:productId', [verifyToken, checkUser], productController.updateProductById)
productRouter.delete('/products/:productId', [verifyToken, checkUser], productController.deleteProductById)

module.exports = { productRouter }