
const expect = require("chai").expect;
const request = require("supertest");
const productTypeModel = require('../app/models/productType')
const app = require('../index')
const mongoose = require('mongoose');


describe("RESTFul ProductType API", () => {
    before(async () => {
        await productTypeModel.deleteMany({});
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



    // Test case cho API get all productType
    describe("GET all productTypes", () => {
        it("It should get all the productTypes of database", async () => {
            const productTypes = [
                {
                    name: 'A',
                    description: "Type A"
                },
                {
                    name: 'B',
                    description: "Type B"
                }
            ]
            await productTypeModel.insertMany(productTypes)
            const res = await request(app).get('/productTypes')
            console.log(res.body.data);
            expect(res.status).to.equal(200)
            expect(res.body.data.length).to.equal(2)
        })
    })

    // // Test case cho API get productType by id
    describe('Get productType by id', () => {
        it('It should return a productType if valid id is passed', async () => {
            const productType = new productTypeModel({
                _id: new mongoose.Types.ObjectId(),
                name: 'C',
                description: "Type C"
            })
            await productType.save()
            const res = await request(app).get('/productTypes/' + productType._id)
            expect(res.status).to.equal(200)
            expect(res.body.data).to.have.property('name', 'C')
        })
        it('It should return 400 error when invalid object id is passed', async () => {
            const res = await request(app).get('/productTypes/1')
            expect(res.status).to.equal(400)
        })
        it("should return 404 error when valid object id is passed but does not exist", async () => {
            const res = await request(app).get("/productTypes/5f43ef20c1d4a133e4628181");
            expect(res.status).to.equal(404);
        });
    })

    // Test case cho API post productType
    describe('Post a productType', () => {
        it('It should return a productType when all request body is valid', async () => {
            const res = await request(app)
                .post('/productTypes')
                .send({
                    name: 'D',
                    description: "Type D"
                })
            const data = res.body
            expect(res.status).to.equal(201)
            expect(data.data).to.have.property('_id')
            expect(data.data).to.have.property('name', 'D')
            expect(data.data).to.have.property('description', "Type D")

            const productType = await productTypeModel.findOne({ name: 'D' })
            expect(productType.name).to.equal('D')
            expect(productType.description).to.equal("Type D")
        })
    })

    // Test case cho API put productType by id
    describe("Update a productType by id", () => {
        it("should update the existing productType and return 200", async () => {
            const productType = {
                _id: new mongoose.Types.ObjectId(),
                name: 'E',
                description: "Type E"
            }
            await productTypeModel.create(productType);

            const res = await request(app)
                .put("/productTypes/" + productType._id)
                .send({
                    name: 'F',
                    description: "Type F"
                });

            expect(res.status).to.equal(200);
            const dataAfterUpdate = await productTypeModel.findById(productType._id);
            expect(dataAfterUpdate).to.have.property("name", "F");
            expect(dataAfterUpdate).to.have.property("description", "Type F");
        });
    });

    // // Test case cho API delete productType by id
    let productTypeId = '';
    describe("Delete a productType by id", () => {
        it("should delete requested id and return response 200", async () => {
            const productType = {
                _id: new mongoose.Types.ObjectId(),
                name: 'G',
                description: "Type G"
            }
            await productTypeModel.create(productType);
            productTypeId = productType._id;
            const res = await request(app).delete("/productTypes/" + productTypeId);
            expect(res.status).to.be.equal(200);
        });

        it("should return 404 when deleted productType is requested", async () => {
            let res = await request(app).get("/productTypes/" + productTypeId);
            expect(res.status).to.be.equal(404);
        });
    });
})