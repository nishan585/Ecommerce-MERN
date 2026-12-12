const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   POST /api/orders
// @desc    Place a new order with server-side stock check & price calculation (Authenticated)
router.post('/', verifyToken, async (req, res) => {
  try {
    const { items, deliveryAddress } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Order must contain at least one item.' });
    }
    if (!deliveryAddress) {
      return res.status(400).json({ message: 'Delivery address is required.' });
    }

    let totalAmount = 0;
    const verifiedItems = [];

    // 1. Validate every item against the database
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.product}` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for "${product.name}". Available: ${product.stock}`,
        });
      }

      verifiedItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price, // Trust DB price, not client price
      });

      totalAmount += product.price * item.quantity;
    }

    // 2. Deduct stock from each product
    for (const item of verifiedItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    // 3. Create the order
    const order = await Order.create({
      user: req.user.id,
      items: verifiedItems,
      totalAmount,
      deliveryAddress,
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: 'Error placing order.', error: error.message });
  }
});

// @route   GET /api/orders/my-orders
// @desc    Get logged-in customer's order history
router.get('/my-orders', verifyToken, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('items.product', 'name image')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching your orders.', error: error.message });
  }
});

// @route   GET /api/orders
// @desc    Get all orders across all users (Admin only)
router.get('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('items.product', 'name')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching all orders.', error: error.message });
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status (Admin only)
router.put('/:id/status', verifyToken, isAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status.' });
    }

    const updated = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
      .populate('user', 'name email')
      .populate('items.product', 'name');

    if (!updated) return res.status(404).json({ message: 'Order not found.' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating order status.', error: error.message });
  }
});

module.exports = router;