const express = require("express");

const productController = require("../controllers/product");

const productRouter = express.Router();


productRouter.use((req, res, next) => {
    console.log("Request URL product: ", req.url);
    next();
});

productRouter.get('/products', productController.getAllProductsWithCondition)
// productRouter.get('/products/:productId', productController.getProductById)
productRouter.post('/products', productController.createProduct)
productRouter.put('/products/:productId', productController.updateProductById)
productRouter.get('/products/:productId', productController.deleteProductById)

module.exports = { productRouter }