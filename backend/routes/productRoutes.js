
const express = require("express");
const router = express.Router();

const {
    addProduct,
    getProducts,
    getProductsByWholesaler
} = require("../controllers/productController");

// Add product without image
router.post("/add", addProduct);

// Get all products
router.get("/", getProducts);

// Get products by wholesaler
router.get("/wholesaler/:id", getProductsByWholesaler);

module.exports = router;
