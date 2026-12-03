const express = require('express');
const crypto = require('crypto');
const Household = require('../models/Household');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Create household
router.post('/create', auth, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Household name is required' });

    const user = await User.findById(req.user.id);
    if (user.household) return res.status(400).json({ message: 'You already belong to a household' });

    const inviteCode = crypto.randomBytes(4).toString('hex').toUpperCase();
    const household = await Household.create({
      name,
      inviteCode,
      members: [req.user.id],
      createdBy: req.user.id,
    });

    user.household = household._id;
    await user.save();

    res.status(201).json(household);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Join household via invite code
router.post('/join', auth, async (req, res) => {
  try {
    const { inviteCode } = req.body;
    if (!inviteCode || !inviteCode.trim()) {
      return res.status(400).json({ message: 'Invite code is required' });
    }
    const household = await Household.findOne({ inviteCode: inviteCode.trim().toUpperCase() });
    if (!household) return res.status(404).json({ message: 'Invalid invite code' });

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.household) return res.status(400).json({ message: 'You already belong to a household' });

    household.members.push(req.user.id);
    await household.save();
    user.household = household._id;
    await user.save();

    res.json(household);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get current household info
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.household) return res.status(404).json({ message: 'No household found' });

    const household = await Household.findById(user.household).populate('members', 'name email');
    if (!household) return res.status(404).json({ message: 'No household found' });
    res.json(household);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Leave household
router.post('/leave', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.household) return res.status(400).json({ message: 'Not in a household' });

    const household = await Household.findById(user.household);
    if (household) {
      household.members = household.members.filter((m) => m.toString() !== req.user.id);
      await household.save();
    }

    user.household = null;
    await user.save();

    res.json({ message: 'Left household' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
