import "dotenv/config";

import { connectDB } from "../config/db.js";
import Product from "../models/Product.js";
import mongoose from "mongoose";

const sampleProducts = [
  {
    sku: "TOP-001",
    name: "Basic Cotton Shirt",
    description: "Soft cotton crew-neck shirt.",
    price: 39900,
    category: "상의",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400",
  },
  {
    sku: "BTM-001",
    name: "Slim Fit Chinos",
    description: "Comfortable slim-fit chino pants.",
    price: 59000,
    category: "하의",
    image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400",
  },
  {
    sku: "ACC-001",
    name: "Leather Belt",
    price: 29000,
    category: "악세사리",
    image: "https://images.unsplash.com/photo-1624222247344-550fb60583fd?w=400",
  },
];

const seed = async () => {
  try {
    await connectDB();
    await Product.deleteMany();
    await Product.insertMany(sampleProducts);
    console.log(`Seeded ${sampleProducts.length} products`);
  } catch (error) {
    console.error("Seed failed:", error.message);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

seed();
