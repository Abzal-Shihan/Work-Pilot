const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

const User = require("../models/User");

dotenv.config();

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const existingAdmin = await User.findOne({
            role: "admin"
        });

        if (existingAdmin) {
            console.log("Admin account already exists.");
            return;
        }

        const password = process.env.ADMIN_PASSWORD;

        if (!password) {
            throw new Error("ADMIN_PASSWORD is missing from .env");
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await User.create({
            name: process.env.ADMIN_NAME || "Main Admin",
            email: process.env.ADMIN_EMAIL,
            password: hashedPassword,
            role: "admin",
            employeeType: "existing"
        });

        console.log("Admin account created successfully!");

    } catch (error) {
        console.error("Admin creation failed:", error.message);

    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();