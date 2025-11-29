const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  next();
};

// Get all rooms
router.get('/', async (req, res) => {
  try {
    const { type, status, minPrice, maxPrice, checkIn, checkOut } = req.query;
    let query = { isActive: true };
    if (type) query.type = type;
    if (status) query.status = status;
    if (minPrice || maxPrice) {
      query.pricePerNight = {};
      if (minPrice) query.pricePerNight.$gte = Number(minPrice);
      if (maxPrice) query.pricePerNight.$lte = Number(maxPrice);
    }
    let rooms = await Room.find(query).sort('roomNumber');
    
    // Check availability for date range
    if (checkIn && checkOut) {
      const bookedRooms = await Booking.find({
        status: { $nin: ['cancelled', 'checked_out'] },
        $or: [
          { checkIn: { $lt: new Date(checkOut) }, checkOut: { $gt: new Date(checkIn) } }
        ]
      }).distinct('room');
      rooms = rooms.filter(room => !bookedRooms.some(id => id.equals(room._id)));
    }
    res.json({ success: true, count: rooms.length, data: rooms });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get single room
router.get('/:id', async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
    res.json({ success: true, data: room });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create room
router.post('/', protect, authorize('admin', 'manager'), upload.array('images', 5), [
  body('roomNumber').notEmpty(),
  body('type').isIn(['single', 'double', 'deluxe', 'vip']),
  body('pricePerNight').isNumeric()
], validate, async (req, res) => {
  try {
    const { roomNumber, type, pricePerNight, capacity, amenities, description, floor } = req.body;
    const existingRoom = await Room.findOne({ roomNumber });
    if (existingRoom) return res.status(400).json({ success: false, message: 'Room number already exists' });
    const images = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];
    const room = await Room.create({
      roomNumber, type, pricePerNight, capacity,
      amenities: amenities ? JSON.parse(amenities) : [],
      images, description, floor
    });
    res.status(201).json({ success: true, data: room });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update room
router.put('/:id', protect, authorize('admin', 'manager'), upload.array('images', 5), async (req, res) => {
  try {
    let room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
    const updates = { ...req.body };
    if (updates.amenities && typeof updates.amenities === 'string') {
      updates.amenities = JSON.parse(updates.amenities);
    }
    if (req.files?.length) {
      updates.images = [...room.images, ...req.files.map(f => `/uploads/${f.filename}`)];
    }
    room = await Room.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    res.json({ success: true, data: room });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete room (soft delete)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
    res.json({ success: true, message: 'Room deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
