
require("dotenv").config();

const mongoose = require("mongoose");
const prompts = require("prompts");
const User = require("../models/User");

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully.");

    const response = await prompts([
      {
        type: "text",
        name: "name",
        message: "Admin name:",
        validate: (value) =>
          value.trim() ? true : "Name is required",
      },
      {
        type: "text",
        name: "email",
        message: "Admin email:",
        validate: (value) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
            ? true
            : "Enter a valid email",
      },
      {
        type: "password",
        name: "password",
        message: "Admin password:",
        validate: (value) =>
          value.length >= 12
            ? true
            : "Password must be at least 12 characters",
      },
      {
        type: "password",
        name: "confirmPassword",
        message: "Confirm password:",
      },
    ]);

    const { name, email, password, confirmPassword } = response;

    if (!name || !email || !password || !confirmPassword) {
      console.log("Account creation cancelled.");
      return;
    }

    if (password !== confirmPassword) {
      console.log("Passwords do not match.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      console.log("An account with this email already exists.");
      return;
    }

    await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: "admin",
    });

    console.log("Administrator created successfully!");
    console.log(`Name: ${name}`);
    console.log(`Email: ${normalizedEmail}`);
  } catch (error) {
    console.error("Error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
