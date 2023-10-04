//B1: Khai bao thu vien mongoose
const mongoose = require("mongoose");

//B2: Khai bao thu vien Schema cua mongoose
const Schema = mongoose.Schema;

//B3: Tao doi tuong Schema bao gom cac thuoc tinh cua collection

//B3: Tao doi tuong Schema bao gom cac thuoc tinh cua collection
const customerSchema = new Schema({
  _id: mongoose.Types.ObjectId,
  fullName: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  address: {
    type: String,
    default: "",
  },
  city: {
    type: String,
    default: "",
  },
  country: {
    type: String,
    default: "",
  },
  orders: [
    {
      type: mongoose.Types.ObjectId,
      ref: "order",
    },
  ],
  roles: [
    {
      type: mongoose.Types.ObjectId,
      ref: "roles",
    },
  ],
  isDeleted: {
    type: Boolean,
    default: false
  }
});
//B4: export Schema ra model
module.exports = mongoose.model("customer", customerSchema);
