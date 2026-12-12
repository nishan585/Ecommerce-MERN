const express = require('express');
const Category = require('../models/Category');
const Product = require('../models/Product');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   GET /api/categories
// @desc    Get all categories (Public)
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching categories.', error: error.message });
  }
});

// @route   POST /api/categories
// @desc    Create a category (Admin only)
router.post('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Category name is required.' });

    const existing = await Category.findOne({ name });
    if (existing) return res.status(400).json({ message: 'Category already exists.' });

    const category = await Category.create({ name, description });
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: 'Error creating category.', error: error.message });
  }
});

// @route   PUT /api/categories/:id
// @desc    Update a category (Admin only)
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const updated = await Category.findByIdAndUpdate(
      req.params.id,
      { name: req.body.name, description: req.body.description },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: 'Category not found.' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating category.', error: error.message });
  }
});

// @route   DELETE /api/categories/:id
// @desc    Delete a category only if no products use it (Admin only)
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const linkedProducts = await Product.countDocuments({ category: req.params.id });
    if (linkedProducts > 0) {
      return res.status(400).json({
        message: `Cannot delete category: ${linkedProducts} product(s) are still assigned to it.`,
      });
    }

    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Category not found.' });
    res.json({ message: 'Category deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting category.', error: error.message });
  }
});

module.exports = router;