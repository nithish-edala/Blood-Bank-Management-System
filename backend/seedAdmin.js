// seedAdmin.js — Run once to create the initial admin account
// Usage: node seedAdmin.js
// Configure credentials in backend/.env before running

import mongoose from "mongoose";
import dotenv from "dotenv";
import Admin from "./models/adminModel.js";

dotenv.config();

// Validate required environment variables
if (!process.env.MONGO_URI) {
  console.error("❌ MONGO_URI is not set in .env file");
  process.exit(1);
}
if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
  console.error("❌ ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env file");
  process.exit(1);
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected ✅"))
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });

const seedAdmin = async () => {
  try {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    const name = process.env.ADMIN_NAME || "System Admin";

    // Remove any existing admin with the same email to allow re-seeding
    const deleted = await Admin.deleteMany({ email });
    if (deleted.deletedCount > 0) {
      console.log(`🗑️  Removed existing admin with email: ${email}`);
    }

    const admin = new Admin({ name, email, password, role: "admin" });
    await admin.save(); // Password hashed by pre-save hook in adminModel.js

    console.log(`✅ Admin seeded successfully`);
    console.log(`   Email: ${email}`);
    console.log(`   Name:  ${name}`);
    console.log(`   Role:  admin`);
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error.message);
    process.exit(1);
  }
};

seedAdmin();
