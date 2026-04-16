const express  = require("express");
const mongoose = require("mongoose");
const cors     = require("cors");

const app  = express();
const PORT = process.env.PORT || 3001;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/shopeasy";

app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(MONGO_URI)
  .then(() => console.log("Product Service: MongoDB connected"))
  .catch(err => console.error("MongoDB error:", err));

// Product schema
const ProductSchema = new mongoose.Schema({
  name:      { type: String, required: true },
  price:     { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
});
const Product = mongoose.model("Product", ProductSchema);

// Routes
app.get("/products", async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.json(products);
});

app.post("/products", async (req, res) => {
  const { name, price } = req.body;
  const product = new Product({ name, price });
  await product.save();
  res.status(201).json(product);
});

app.get("/health", (req, res) => res.json({ status: "ok", service: "product-service" }));

app.listen(PORT, () => console.log(`Product Service running on port ${PORT}`));