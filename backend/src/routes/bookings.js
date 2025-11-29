const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const QRCode = require('qrcode');
const Booking = require('../models/Booking');
const Room = require('../models/Room');
const Customer = require('../models/Customer');
const { protect } = require('../middleware/auth');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  next();
};

// Get all bookings
router.get('/', protect, async (req, res) => {
  try {
    const { status, startDate, endDate, room, customer } = req.query;
    let query = {};
    if (status) query.status = status;
    if (room) query.room = room;
    if (customer) query.customer = customer;
    if (startDate || endDate) {
      query.checkIn = {};
      if (startDate) query.checkIn.$gte = new Date(startDate);
      if (endDate) query.checkIn.$lte = new Date(endDate);
    }
    const bookings = await Booking.find(query)
      .populate('customer', 'firstName lastName email phone')
      .populate('room', 'roomNumber type pricePerNight')
      .populate('createdBy', 'name')
      .sort('-createdAt');
    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get booking calendar data
router.get('/calendar', protect, async (req, res) => {
  try {
    const { month, year } = req.query;
    const startDate = new Date(year || new Date().getFullYear(), (month || new Date().getMonth()) - 1, 1);
    const endDate = new Date(year || new Date().getFullYear(), month || new Date().getMonth() + 1, 0);
    const bookings = await Booking.find({
      status: { $nin: ['cancelled'] },
      $or: [
        { checkIn: { $gte: startDate, $lte: endDate } },
        { checkOut: { $gte: startDate, $lte: endDate } },
        { checkIn: { $lte: startDate }, checkOut: { $gte: endDate } }
      ]
    }).populate('room', 'roomNumber type').populate('customer', 'firstName lastName');
    res.json({ success: true, data: bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get single booking
router.get('/:id', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('customer').populate('room').populate('createdBy', 'name');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Check room availability
router.post('/check-availability', async (req, res) => {
  try {
    const { roomId, checkIn, checkOut, excludeBookingId } = req.body;
    let query = {
      room: roomId,
      status: { $nin: ['cancelled', 'checked_out'] },
      $or: [
        { checkIn: { $lt: new Date(checkOut) }, checkOut: { $gt: new Date(checkIn) } }
      ]
    };
    if (excludeBookingId) query._id = { $ne: excludeBookingId };
    const conflictingBooking = await Booking.findOne(query);
    res.json({ success: true, available: !conflictingBooking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create booking
router.post('/', protect, [
  body('customer').notEmpty(),
  body('room').notEmpty(),
  body('checkIn').isISO8601(),
  body('checkOut').isISO8601()
], validate, async (req, res) => {
  try {
    const { customer, room, checkIn, checkOut, guests, specialRequests, paymentMethod } = req.body;
    
    // Check for double booking
    const conflictingBooking = await Booking.findOne({
      room,
      status: { $nin: ['cancelled', 'checked_out'] },
      $or: [{ checkIn: { $lt: new Date(checkOut) }, checkOut: { $gt: new Date(checkIn) } }]
    });
    if (conflictingBooking) {
      return res.status(400).json({ success: false, message: 'Room is not available for selected dates' });
    }
    
    const roomData = await Room.findById(room);
    if (!roomData) return res.status(404).json({ success: false, message: 'Room not found' });
    
    const nights = Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24));
    const totalAmount = nights * roomData.pricePerNight;
    
    const booking = await Booking.create({
      customer, room, checkIn, checkOut, guests, totalAmount, specialRequests, paymentMethod, createdBy: req.user._id
    });
    
    // Generate QR code
    const qrData = JSON.stringify({ bookingNumber: booking.bookingNumber, room: roomData.roomNumber });
    booking.qrCode = await QRCode.toDataURL(qrData);
    await booking.save();
    
    const populatedBooking = await Booking.findById(booking._id)
      .populate('customer', 'firstName lastName email phone')
      .populate('room', 'roomNumber type pricePerNight');
    
    res.status(201).json({ success: true, data: populatedBooking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update booking
router.put('/:id', protect, async (req, res) => {
  try {
    let booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    
    const { checkIn, checkOut, room } = req.body;
    if (checkIn || checkOut || room) {
      const conflictingBooking = await Booking.findOne({
        _id: { $ne: req.params.id },
        room: room || booking.room,
        status: { $nin: ['cancelled', 'checked_out'] },
        $or: [{
          checkIn: { $lt: new Date(checkOut || booking.checkOut) },
          checkOut: { $gt: new Date(checkIn || booking.checkIn) }
        }]
      });
      if (conflictingBooking) {
        return res.status(400).json({ success: false, message: 'Room is not available for selected dates' });
      }
    }
    
    booking = await Booking.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('customer', 'firstName lastName email phone')
      .populate('room', 'roomNumber type pricePerNight');
    res.json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Check-in
router.put('/:id/checkin', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.status !== 'confirmed' && booking.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Cannot check in this booking' });
    }
    booking.status = 'checked_in';
    booking.actualCheckIn = new Date();
    await booking.save();
    await Room.findByIdAndUpdate(booking.room, { status: 'occupied' });
    res.json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Check-out
router.put('/:id/checkout', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.status !== 'checked_in') {
      return res.status(400).json({ success: false, message: 'Guest is not checked in' });
    }
    booking.status = 'checked_out';
    booking.actualCheckOut = new Date();
    await booking.save();
    await Room.findByIdAndUpdate(booking.room, { status: 'cleaning' });
    await Customer.findByIdAndUpdate(booking.customer, {
      $inc: { totalStays: 1, totalSpent: booking.totalAmount }
    });
    res.json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Cancel booking
router.delete('/:id', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.status === 'checked_in') {
      return res.status(400).json({ success: false, message: 'Cannot cancel a checked-in booking' });
    }
    booking.status = 'cancelled';
    await booking.save();
    res.json({ success: true, message: 'Booking cancelled successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
