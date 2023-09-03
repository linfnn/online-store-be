const expect = require("chai").expect;
const request = require("supertest");
const orderDetailModel = require('../app/models/orderDetail');
const productModel = require('../app/models/product')
const app = require('../index')
const mongoose = require('mongoose');

let orderDetailId = "";

describe("/", () => {
    before(async () => {

        await orderDetailModel.deleteMany({});
    });

    after(async () => {
        // mongoose.disconnect();
    });

    it("should connect and disconnect to mongodb", async () => {
        // console.log(mongoose.connection.states);
        mongoose.disconnect();
        mongoose.connection.on('disconnected', () => {
            expect(mongoose.connection.readyState).to.equal(0);
        });
        mongoose.connection.on('connected', () => {
            expect(mongoose.connection.readyState).to.equal(1);
        });
        mongoose.connection.on('error', () => {
            expect(mongoose.connection.readyState).to.equal(99);
        });

        await mongoose.connect("mongodb://127.0.0.1:27017/CRUD_Shop24h");
    });

    describe("POST new orderDetail", () => {
        it("should return orderDetail when the all request body is valid", async () => {
            const product = await productModel.findOne().skip(0);
            const res = await request(app)
                .post("/orderDetails")
                .send({
                    product: product._id,
                    quantity: 5
                });
            const data = res.body;
            expect(res.status).to.equal(201);
            expect(data.data).to.have.property("_id");
            expect(data.data).to.have.property("quantity", 5);

            const orderDetail = await orderDetailModel.findOne({ product: product._id });
            console.log(orderDetail);
            expect(orderDetail.product.toString()).to.equal(product._id.toString());
            expect(orderDetail.quantity).to.equal(5);

        });
    });

    describe("GET All orderDetails", () => {
        it("should return all orderDetail", async () => {
            const product = await productModel.findOne().skip(0);

            const orderDetails = [
                {
                    product: product._id,
                    quantity: 4
                },
                {
                    product: product._id,
                    quantity: 8
                }
            ];
            await orderDetailModel.insertMany(orderDetails);
            const res = await request(app).get("/orderDetails");
            console.log(res.body)
            expect(res.status).to.equal(200);
            expect(res.body.data.length).to.equal(3);
        });
    });

    describe("GET orderDetail by id", () => {
        it("should return a orderDetail if valid id is passed", async () => {
            const product = await productModel.findOne().skip(0);

            const orderDetail = new orderDetailModel({
                _id: new mongoose.Types.ObjectId(),
                product: product._id,
                quantity: 1
            });
            await orderDetail.save();
            const res = await request(app).get("/orderDetails/" + orderDetail._id);
            expect(res.status).to.equal(200);
            expect(res.body.data).to.have.property("quantity", 1);
        });

        it("should return 400 error when invalid object id is passed", async () => {
            const res = await request(app).get("/orderDetails/1");
            expect(res.status).to.equal(400);
        });

        it("should return 404 error when valid object id is passed but does not exist", async () => {
            const res = await request(app).get("/orderDetails/5f43ef20c1d4a133e4628181");
            expect(res.status).to.equal(404);
        });
    });

    describe("PUT  orderDetail by id", () => {
        it("should update the existing orderDetail and return 200", async () => {
            const product = await productModel.findOne().skip(0);

            const orderDetail = new orderDetailModel({
                _id: new mongoose.Types.ObjectId(),
                product: product._id,
                quantity: 9
            });
            await orderDetail.save();

            const res = await request(app)
                .put("/orderDetails/" + orderDetail._id)
                .send({
                    product: product._id,
                    quantity: 10
                });


            expect(res.status).to.equal(200);
            const orderDetailUpdated = await orderDetailModel.findOne({ _id: orderDetail._id });
            console.log(orderDetailUpdated)
            expect(orderDetailUpdated).to.have.property("quantity", 10);
        });
    });

    describe("DELETE  orderDetail by id", () => {
        it("should delete requested id and return response 200", async () => {
            const product = await productModel.findOne().skip(0);

            const orderDetail = new orderDetailModel({
                _id: new mongoose.Types.ObjectId(),
                product: product._id,
                quantity: 6
            });
            await orderDetail.save();
            orderDetailId = orderDetail._id;
            const res = await request(app).delete("/orderDetails/" + orderDetailId);
            expect(res.status).to.be.equal(200);
        });

        it("should return 404 when deleted course is requested", async () => {
            let res = await request(app).get("/orderDetails/" + orderDetailId);
            expect(res.status).to.be.equal(404);
        });
    });

})
