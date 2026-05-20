import mongoose from "mongoose";
import express from "express";
import cors from "cors";
import productRoutes from "./routes/productRouter.js";
import categoryRoutes from "./routes/categoryRouter.js";
import salesRouter from "./routes/salesRouter.js";
import purchaseRouter from "./routes/purchaseRouter.js";
import dashboardRouter from "./routes/dashboardRouter.js";

const app = express();

app.use(cors());
app.use(express.json());


app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/sales", salesRouter);
app.use("/api/purchase", purchaseRouter);
app.use("/api/dashboard", dashboardRouter);




app.get("/", (req, res) => {
    res.send("Hello World!");
});
mongoose.connect("mongodb://localhost:27017/Akram-shop").then(() => {
    console.log("Connected to MongoDB");

}).catch((err) => {
    console.error("Error connecting to MongoDB", err);
});

app.listen(5000, () => {
    console.log("Server is running on port 5000");
});