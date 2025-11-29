const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Customer = require('../models/Customer');
const Booking = require('../models/Booking');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  next();
};

// Get all customers
router.get('/', protect, async (req, res) => {
  try {
    const { search, vip } = req.query;
    let query = {};
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }
    if (vip === 'true') query.vipStatus = true;
    const customers = await Customer.find(query).sort('-createdAt');
    res.json({ success: true, count: customers.length, data: customers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get customer with stay history
router.get('/:id', protect, async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ success: false, message: 'Customer not found' });
    const bookings = await Booking.find({ customer: req.params.id }).populate('room', 'roomNumber type').sort('-checkIn');
    res.json({ success: true, data: { customer, stayHistory: bookings } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create customer
router.post('/', protect, upload.single('idProof'), [
  body('firstName').notEmpty(),
  body('lastName').notEmpty(),
  body('email').isEmail(),
  body('phone').notEmpty(),
  body('idType').isIn(['passport', 'national_id', 'driving_license']),
  body('idNumber').notEmpty()
], validate, async (req, res) => {
  try {
    const customerData = { ...req.body };
    if (req.file) customerData.idProofImage = `/uploads/${req.file.filename}`;
    if (customerData.address && typeof customerData.address === 'string') {
      customerData.address = JSON.parse(customerData.address);
    }
    const customer = await Customer.create(customerData);
    res.status(201).json({ success: true, data: customer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update customer
router.put('/:id', protect, upload.single('idProof'), async (req, res) => {
  try {
    const updates = { ...req.body };
    if (req.file) updates.idProofImage = `/uploads/${req.file.filename}`;
    if (updates.address && typeof updates.address === 'string') {
      updates.address = JSON.parse(updates.address);
    }
    const customer = await Customer.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!customer) return res.status(404).json({ success: false, message: 'Customer not found' });
    res.json({ success: true, data: customer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
