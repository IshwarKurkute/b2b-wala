
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const connectDB = require("./config/db");

const wholesalerRoutes = require("./routes/wholesalerRoutes");
const productRoutes = require("./routes/productRoutes");
const retailerRoutes = require("./routes/retailerRoutes");
const orderRoutes = require("./routes/orderRoutes");
const driverRoutes = require("./routes/driverRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

const app = express();

// =================================
// MIDDLEWARE
// =================================

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));

// =================================
// STATIC UPLOAD FOLDER
// =================================

const uploadPath = path.join(__dirname, "uploads");

app.use("/uploads", express.static(uploadPath));

// =================================
// API ROUTES
// =================================

app.use("/api/wholesaler", wholesalerRoutes);

app.use("/api/products", productRoutes);

app.use("/api/retailers", retailerRoutes);

app.use("/api/orders", orderRoutes);

app.use("/api/drivers", driverRoutes);

app.use("/api/payments", paymentRoutes);

// =================================
// HOME ROUTE
// =================================

app.get("/", (req, res) => {

    res.send("B2B Wala Backend Running Successfully");

});

// =================================
// HEALTH CHECK
// =================================

app.get("/api/health", (req, res) => {

    res.status(200).json({
        success: true,
        message: "B2B Wala API is running"
    });

});

// =================================
// SERVER START
// =================================

const PORT = process.env.PORT || 5000;

async function startServer() {

    try {

        await connectDB();

        app.listen(PORT, () => {

            console.log(`B2B Wala server running on port ${PORT}`);

        });

    } catch (error) {

        console.error("SERVER START ERROR:", error);

        process.exit(1);

    }

}

startServer();
