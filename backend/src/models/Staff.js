const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  position: { type: String, enum: ['manager', 'receptionist', 'housekeeping', 'security', 'maintenance'], required: true },
  department: { type: String },
  salary: { type: Number, required: true },
  hireDate: { type: Date, default: Date.now },
  schedule: [{
    day: { type: String, enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] },
    startTime: String,
    endTime: String,
    isOff: { type: Boolean, default: false }
  }],
  emergencyContact: { name: String, phone: String, relationship: String },
  address: { street: String, city: String },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Staff', staffSchema);
