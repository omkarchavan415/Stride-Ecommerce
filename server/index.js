import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { api } from "./api.js";
import { seedProducts } from "./seed.js";

dotenv.config();

const port = process.env.PORT || 5000;

const app = express();

app.use(express.json());

const connectDB=async()=>{
    try{
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("mongodb connected successfully");
    }
    catch(error){
        console.log("Database connection failed:",error.message);
        process.exit(1);//STOPS THE APPLICATION IF APPLICATION FAILS
    }
};

app.use("/api", api);
app.use(express.static("dist"));
app.get("/", (req, res) => res.send("E-commerce API is running"));

app.use((error, req, res, next) => {
    if (error.status === 400 || error.status === 413) {
        return res.status(error.status).json({ message: "Invalid request body." });
    }
    console.error(error.message);
    res.status(500).json({ message: "Store unavailable. Please try again." });
});

await connectDB();
await seedProducts();

app.listen(port, "127.0.0.1", ()=>{
    console.log(`server is running on port ${port}`);
});
