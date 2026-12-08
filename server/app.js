const multer = require("multer");
const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerDocument = require("./swagger-output.json");
const path = require("path");


const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const reportRoutes = require("./routes/reportRoutes");
const careerRoutes = require("./routes/careerRoutes");
const jobRoutes = require("./routes/jobRoutes");
const settingRoutes = require("./routes/settingRoutes");
const storageRoutes = require("./routes/storageRoutes");
const imageRoutes = require("./routes/imageRoutes");

const { errorHandler } = require("./middleware/errorMiddleware");


const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
    ],
    credentials: true,
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Tous Les Jours API is running");
});


app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/careers", careerRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/settings", settingRoutes);
app.use("/api/storage", storageRoutes);
app.use("/api/images", imageRoutes);
app.use("/uploads",express.static(path.join(__dirname, "uploads")));


app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      message: err.message,
    });
  }

  if (err.message && err.message.includes("Only JPG")) {
    return res.status(400).json({
      message: err.message,
    });
  }

  next(err);
});
app.use(errorHandler);

module.exports = app;