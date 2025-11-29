const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true },
  phone: { type: String, required: true },
  idType: { type: String, enum: ['passport', 'national_id', 'driving_license'], required: true },
  idNumber: { type: String, required: true },
  idProofImage: { type: String },
  address: { street: String, city: String, country: String },
  specialRequests: { type: String },
  vipStatus: { type: Boolean, default: false },
  totalStays: { type: Number, default: 0 },
  totalSpent: { type: Number, default: 0 }
}, { timestamps: true });

customerSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

module.exports = mongoose.model('Customer', customerSchema);
