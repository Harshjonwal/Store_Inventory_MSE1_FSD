const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
app.use(express.json());

mongoose
.connect(process.env.MONGO_URI)
.then(() => {
  console.log("Connected to MongoDB");
})
.catch((err) => {
  console.error("Error connecting to MongoDB:", err);
});


// Product Schema

const productSchema = new mongoose.Schema({

  productName: {
    type: String,
    required: true
  },

  productCode: {
    type: String,
    required: true,
    unique: true
  },

  category: {
    type: String
  },

  supplierName: {
    type: String,
    required: true
  },

  quantityInStock: {
    type: Number,
    min: 0
  },

  reorderLevel: {
    type: Number,
    min: 1
  },

  unitPrice: {
    type: Number,
    min: 1
  },

  manufactureDate: {
    type: Date
  },

  productType: {
    type: String,
    enum: ["Perishable", "Non-Perishable"]
  },

  status: {
    type: String,
    enum: ["Available", "Out of Stock"],
    default: "Available"
  }

});

const Product = mongoose.model("Product", productSchema);


app.get("/", (req, res) => {
  res.send("Store Inventory API Running");
});


// ADD PRODUCT

app.post("/products", async (req, res) => {

  try {

    const product = new Product(req.body);

    await product.save();

    res.status(201).json(product);

  } catch (error) {

    res.status(400).json({ error: error.message });

  }

});


// GET ALL PRODUCTS

app.get("/products", async (req, res) => {

  try {

    const products = await Product.find();

    res.status(200).json(products);

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});


// GET PRODUCT BY ID

app.get("/products/:id", async (req, res) => {

  try {

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json(product);

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});


// UPDATE PRODUCT

app.put("/products/:id", async (req, res) => {

  try {

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json(product);

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});


// DELETE PRODUCT

app.delete("/products/:id", async (req, res) => {

  try {

    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({ message: "Product deleted successfully" });

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});


// SEARCH PRODUCT BY NAME

app.get("/products/search", async (req, res) => {

  try {

    const name = req.query.name;

    const products = await Product.find({
      productName: { $regex: name, $options: "i" }
    });

    res.status(200).json(products);

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});


// FILTER BY CATEGORY

app.get("/products/category", async (req, res) => {

  try {

    const cat = req.query.cat;

    const products = await Product.find({ category: cat });

    res.status(200).json(products);

  } catch (error) {

    res.status(500).json({ error: error.message });

  }

});


// SERVER

app.listen(process.env.PORT, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});