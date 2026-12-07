
const mongoose = require("mongoose");
const Product = require("../models/products");

// =================================
// ADD PRODUCT WITH IMAGE
// =================================

const addProduct = async (req, res) => {
    try {

        const {
            wholesalerId,
            productName,
            category,
            brand,
            price,
            stock,
            unit,
            description
        } = req.body;

        if (!wholesalerId || !productName || !category ||
            price === undefined || stock === undefined) {

            return res.status(400).json({
                success: false,
                message: "Please fill all required fields."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(wholesalerId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid wholesaler ID."
            });
        }

        const imageFile = req.files?.find(f => f.fieldname === "image");
        const image = imageFile ? imageFile.filename : "";

        const product = await Product.create({
            wholesalerId,
            productName,
            category,
            brand: brand || "",
            price: Number(price),
            stock: Number(stock),
            unit: unit || "Piece",
            description: description || "",
            image
        });

        console.log("PRODUCT CREATED:", product._id);

        return res.status(201).json({
            success: true,
            message: "Product added successfully.",
            product
        });

    } catch (error) {

        console.error("ADD PRODUCT ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// =================================
// GET ALL PRODUCTS
// =================================

const getProducts = async (req, res) => {
    try {

        console.log("DATABASE:", mongoose.connection.name);
        console.log("COLLECTION:", Product.collection.name);

        const products = await Product.find({})
            .sort({ createdAt: -1 });

        console.log("PRODUCT COUNT:", products.length);

        return res.status(200).json({
            success: true,
            count: products.length,
            products
        });

    } catch (error) {

        console.error("GET PRODUCTS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// =================================
// GET PRODUCTS BY WHOLESALER
// =================================

const getProductsByWholesaler = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid wholesaler ID."
            });
        }

        const products = await Product.find({
            wholesalerId: id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: products.length,
            products
        });

    } catch (error) {

        console.error("WHOLESALER PRODUCTS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// =================================
// EXPORT
// =================================

module.exports = {
    addProduct,
    getProducts,
    getProductsByWholesaler
};
