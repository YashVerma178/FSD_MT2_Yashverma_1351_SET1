const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const studentRoutes = require("./routes/studentRoutes");

const app = express();

app.use(express.json());

app.use("/api/students", studentRoutes);

app.use((err, req, res, next) => {

    
    if (err.name === "ValidationError") {
        return res.status(400).json({
            message: "Validation failed",
            errors: Object.values(err.errors).map(
                error => error.message
            )
        });
    }

    
    if (err.code === 11000) {
        return res.status(409).json({
            message: "Roll number already exists"
        });
    }

    
    if (err.name === "CastError") {
        return res.status(400).json({
            message: `Invalid value for ${err.path}`
        });
    }

    
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Invalid JSON body"
        });
    }

    
    res.status(500).json({
        message: "Internal server error"
    });
});


mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        await mongoose.model("Student").init();

        console.log("MongoDB connected");

        app.listen(3000, () => {
            console.log("Server running on port 3000");
        });
    })
    .catch(error => {
        console.log(error);
    });