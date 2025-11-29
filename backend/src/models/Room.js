const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, unique: true },
  type: { type: String, enum: ['single', 'double', 'deluxe', 'vip'], required: true },
  pricePerNight: { type: Number, required: true },
  capacity: { type: Number, required: true, default: 2 },
  amenities: [{ type: String }],
  images: [{ type: String }],
  description: { type: String },
  floor: { type: Number, default: 1 },
  status: { type: String, enum: ['available', 'occupied', 'maintenance', 'cleaning'], default: 'available' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Room', roomSchema);
