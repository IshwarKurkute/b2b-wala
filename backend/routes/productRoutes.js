
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");

const {
    addProduct,
    getProducts,
    getProductsByWholesaler
} = require("../controllers/productController");

// Multer storage config
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, "../uploads"));
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    fileFilter: function (req, file, cb) {
        const allowedTypes = /jpeg|jpg|png|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (extname && mimetype) {
            cb(null, true);
        } else {
            cb(new Error("Only images (jpeg, jpg, png, webp) are allowed"));
        }
    },
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

// Add product with image (image is optional)
// Use upload.any() to parse all form fields and optional files
router.post("/add", upload.any(), addProduct);

// Get all products
router.get("/", getProducts);

// Get products by wholesaler
router.get("/wholesaler/:id", getProductsByWholesaler);

module.exports = router;
