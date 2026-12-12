const express = require('express');
const Product = require('../models/Product');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   GET /api/products
// @desc    Get all products with optional ?search=, ?category=, ?sort= (Public)
router.get('/', async (req, res) => {
  try {
    const { search, category, sort } = req.query;
    const filter = {};

    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }
    if (category) {
      filter.category = category;
    }

    let sortOption = { createdAt: -1 }; // Default: newest first
    if (sort === 'price_asc') sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };

    const products = await Product.find(filter)
      .populate('category', 'name')
      .sort(sortOption);

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching products.', error: error.message });
  }
});

// @route   GET /api/products/:id
// @desc    Get single product details (Public)
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name');
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching product.', error: error.message });
  }
});

// @route   POST /api/products
// @desc    Create a new product (Admin only)
router.post('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const { name, description, price, image, category, stock } = req.body;
    const product = await Product.create({
      name,
      description,
      price,
      image: image || undefined,
      category,
      stock,
    });
    const populated = await product.populate('category', 'name');
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: 'Error creating product.', error: error.message });
  }
});

// @route   PUT /api/products/:id
// @desc    Update a product (Admin only)
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('category', 'name');

    if (!updated) return res.status(404).json({ message: 'Product not found.' });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: 'Error updating product.', error: error.message });
  }
});

// @route   DELETE /api/products/:id
// @desc    Delete a product (Admin only)
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Product not found.' });
    res.json({ message: 'Product deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting product.', error: error.message });
  }
});

module.exports = router;