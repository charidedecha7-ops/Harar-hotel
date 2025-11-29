const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Staff = require('../models/Staff');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  next();
};

// Get all staff
router.get('/', protect, async (req, res) => {
  try {
    const { position, isActive } = req.query;
    let query = {};
    if (position) query.position = position;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    const staff = await Staff.find(query).populate('user', 'name email role').sort('firstName');
    res.json({ success: true, count: staff.length, data: staff });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get staff working today
router.get('/today', protect, async (req, res) => {
  try {
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const today = days[new Date().getDay()];
    const staff = await Staff.find({
      isActive: true,
      'schedule.day': today,
      'schedule.isOff': false
    });
    res.json({ success: true, count: staff.length, data: staff });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get single staff
router.get('/:id', protect, async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id).populate('user', 'name email role');
    if (!staff) return res.status(404).json({ success: false, message: 'Staff not found' });
    res.json({ success: true, data: staff });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create staff
router.post('/', protect, authorize('admin', 'manager'), [
  body('firstName').notEmpty(),
  body('lastName').notEmpty(),
  body('email').isEmail(),
  body('phone').notEmpty(),
  body('position').isIn(['manager', 'receptionist', 'housekeeping', 'security', 'maintenance']),
  body('salary').isNumeric()
], validate, async (req, res) => {
  try {
    const { firstName, lastName, email, phone, position, department, salary, schedule, emergencyContact, address, createUser, password } = req.body;
    
    let userId = null;
    if (createUser && password) {
      const role = position === 'manager' ? 'manager' : 'receptionist';
      const user = await User.create({ name: `${firstName} ${lastName}`, email, password, role, phone });
      userId = user._id;
    }
    
    const staff = await Staff.create({
      user: userId, firstName, lastName, email, phone, position, department, salary,
      schedule: schedule ? JSON.parse(schedule) : [],
      emergencyContact: emergencyContact ? JSON.parse(emergencyContact) : {},
      address: address ? JSON.parse(address) : {}
    });
    
    res.status(201).json({ success: true, data: staff });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update staff
router.put('/:id', protect, authorize('admin', 'manager'), async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.schedule && typeof updates.schedule === 'string') updates.schedule = JSON.parse(updates.schedule);
    if (updates.emergencyContact && typeof updates.emergencyContact === 'string') updates.emergencyContact = JSON.parse(updates.emergencyContact);
    if (updates.address && typeof updates.address === 'string') updates.address = JSON.parse(updates.address);
    
    const staff = await Staff.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!staff) return res.status(404).json({ success: false, message: 'Staff not found' });
    res.json({ success: true, data: staff });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Deactivate staff
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const staff = await Staff.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!staff) return res.status(404).json({ success: false, message: 'Staff not found' });
    if (staff.user) await User.findByIdAndUpdate(staff.user, { isActive: false });
    res.json({ success: true, message: 'Staff deactivated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
