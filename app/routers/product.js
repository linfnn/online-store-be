const express = require("express");

const productController = require("../controllers/product");

const productRouter = express.Router();


productRouter.use((req, res, next) => {
    console.log("Request URL product: ", req.url);
    next();
});

productRouter.get('/', productController.getAllProducts)
productRouter.get('/:productId', productController.getProductById)
productRouter.post('/', productController.createProduct)
productRouter.put('/:productId', productController.updateProductById)
productRouter.delete('/:productId', productController.deleteProductById)

module.exports = { productRouter }