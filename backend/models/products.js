
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({

    wholesalerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Wholesaler",
        required: true
    },

    productName: {
        type: String,
        required: true,
        trim: true
    },

    category: {
        type: String,
        required: true,
        trim: true
    },

    brand: {
        type: String,
        default: ""
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    stock: {
        type: Number,
        required: true,
        min: 0
    },

    unit: {
        type: String,
        default: "Piece"
    },

    description: {
        type: String,
        default: ""
    },

    image: {
        type: String,
        default: ""
    }

}, {
    timestamps: true,
    collection: "products"
});

module.exports = mongoose.model("Product", productSchema);
