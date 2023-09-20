const express = require('express')
const app = express()
const port = 8000
const cors = require('cors')
app.use(express.json())
app.use(cors())

// khai báo và connect mongoDB
const { initial } = require('./data')
const mongoose = require('mongoose')
mongoose.connect('mongodb+srv://diepnguyetnga0308:nguyetnga0308@cluster0.ujlpfvq.mongodb.net/CRUD_Shop24h')
    .then(() => {
        console.log('Successfully connected to MongoDB')
        initial()
    })
    .catch(err => console.log(err))
// Khai báo các model
const { productTypeModel } = require('./app/models/productType')
const { productModel } = require('./app/models/product')
const { customerModel } = require('./app/models/customer')
const { orderModel } = require('./app/models/order')
const { orderDetailModel } = require('./app/models/orderDetail')

app.use((req, res, next) => {
    var today = new Date();
    console.log("Current time: ", today);
    console.log("Method: ", req.method);
    next()
})

const { productRouter } = require('./app/routers/product')
const { productTypeRouter } = require('./app/routers/productType')
const { orderRouter } = require('./app/routers/order')
const { orderDetailRouter } = require('./app/routers/orderDetail')
const { customerRouter } = require('./app/routers/customer')
app.use('/', productRouter)
app.use('/productTypes', productTypeRouter)
app.use('/orders', orderRouter)
app.use('/orderDetails', orderDetailRouter)
app.use('/customers', customerRouter)

app.listen(port, () => console.log(`App listening at: ${port}`))

module.exports = app