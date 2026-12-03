const express = require('express');
const Item = require('../models/Item');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Helper: get household ID for current user
async function getHousehold(userId) {
  const user = await User.findById(userId);
  return user?.household;
}

// GET all items for household
router.get('/', auth, async (req, res) => {
  try {
    const householdId = await getHousehold(req.user.id);
    if (!householdId) return res.status(400).json({ message: 'Join or create a household first' });

    const { category, search, sort } = req.query;
    const filter = { household: householdId };
    if (category && category !== 'All') filter.category = category;
    if (search) filter.name = { $regex: search, $options: 'i' };

    let sortOpt = { createdAt: -1 };
    if (sort === 'expiry') sortOpt = { expiryDate: 1 };
    if (sort === 'name') sortOpt = { name: 1 };
    if (sort === 'quantity') sortOpt = { quantity: 1 };

    const items = await Item.find(filter).sort(sortOpt).populate('addedBy', 'name');
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET expiring items (within 7 days)
router.get('/expiring', auth, async (req, res) => {
  try {
    const householdId = await getHousehold(req.user.id);
    if (!householdId) return res.status(400).json({ message: 'No household found' });

    const now = new Date();
    const sevenDays = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const items = await Item.find({
      household: householdId,
      expiryDate: { $ne: null, $lte: sevenDays },
      quantity: { $gt: 0 },
    }).sort({ expiryDate: 1 });

    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET dont-buy list (sufficient stock = quantity > minStock)
router.get('/dont-buy', auth, async (req, res) => {
  try {
    const householdId = await getHousehold(req.user.id);
    if (!householdId) return res.status(400).json({ message: 'No household found' });

    const items = await Item.find({ household: householdId }).lean();
    const dontBuy = items.filter((item) => item.quantity > item.minStock);
    res.json(dontBuy);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Helper: find item and verify it belongs to the user's household
async function getAuthorizedItem(itemId, userId) {
  const householdId = await getHousehold(userId);
  if (!householdId) return { error: { status: 400, message: 'Join or create a household first' } };

  const item = await Item.findById(itemId);
  if (!item) return { error: { status: 404, message: 'Item not found' } };
  if (item.household.toString() !== householdId.toString()) {
    return { error: { status: 403, message: 'Not authorised to access this item' } };
  }
  return { item };
}

// POST add item
router.post('/', auth, async (req, res) => {
  try {
    const householdId = await getHousehold(req.user.id);
    if (!householdId) return res.status(400).json({ message: 'Join or create a household first' });

    const { name, quantity, unit, category, purchaseDate, expiryDate, minStock } = req.body;
    if (!name || quantity === undefined || quantity === null || quantity === '')
      return res.status(400).json({ message: 'Name and quantity are required' });

    const parsedQty = Number(quantity);
    const parsedMinStock = minStock !== undefined && minStock !== null && minStock !== '' ? Number(minStock) : 1;
    if (Number.isNaN(parsedQty) || parsedQty < 0 || Number.isNaN(parsedMinStock) || parsedMinStock < 0) {
      return res.status(400).json({ message: 'Quantity and minimum stock must be non-negative numbers' });
    }

    const item = await Item.create({
      household: householdId,
      addedBy: req.user.id,
      name,
      quantity: parsedQty,
      unit: unit || 'pcs',
      category: category || 'Groceries',
      purchaseDate: purchaseDate || Date.now(),
      expiryDate: expiryDate || null,
      minStock: parsedMinStock,
    });

    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT update item
router.put('/:id', auth, async (req, res) => {
  try {
    const { item, error } = await getAuthorizedItem(req.params.id, req.user.id);
    if (error) return res.status(error.status).json({ message: error.message });

    const allowedFields = ['name', 'quantity', 'unit', 'category', 'purchaseDate', 'expiryDate', 'minStock'];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    const updated = await Item.findByIdAndUpdate(item._id, updates, {
      new: true,
      runValidators: true,
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH consume (decrement quantity)
router.patch('/:id/consume', auth, async (req, res) => {
  try {
    const { item, error } = await getAuthorizedItem(req.params.id, req.user.id);
    if (error) return res.status(error.status).json({ message: error.message });

    const amount = Number(req.body.amount ?? 1);
    if (Number.isNaN(amount) || amount <= 0) {
      return res.status(400).json({ message: 'Consume amount must be a positive number' });
    }

    item.quantity = Math.max(0, item.quantity - amount);
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE item
router.delete('/:id', auth, async (req, res) => {
  try {
    const { item, error } = await getAuthorizedItem(req.params.id, req.user.id);
    if (error) return res.status(error.status).json({ message: error.message });

    await item.deleteOne();
    res.json({ message: 'Item deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
