const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const { protect, authorize } = require('../middleware/auth');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  next();
};

// Get all payments
router.get('/', protect, async (req, res) => {
  try {
    const { startDate, endDate, method, status } = req.query;
    let query = {};
    if (method) query.method = method;
    if (status) query.status = status;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    const payments = await Payment.find(query)
      .populate('booking', 'bookingNumber')
      .populate('customer', 'firstName lastName')
      .populate('receivedBy', 'name')
      .sort('-createdAt');
    res.json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get payment report
router.get('/report', protect, async (req, res) => {
  try {
    const { startDate, endDate, groupBy } = req.query;
    const start = startDate ? new Date(startDate) : new Date(new Date().setDate(1));
    const end = endDate ? new Date(endDate) : new Date();
    
    const payments = await Payment.find({
      createdAt: { $gte: start, $lte: end },
      status: 'completed'
    });
    
    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
    const byMethod = payments.reduce((acc, p) => {
      acc[p.method] = (acc[p.method] || 0) + p.amount;
      return acc;
    }, {});
    
    // Daily breakdown
    const dailyRevenue = payments.reduce((acc, p) => {
      const date = p.createdAt.toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + p.amount;
      return acc;
    }, {});
    
    res.json({
      success: true,
      data: {
        period: { start, end },
        totalRevenue,
        totalTransactions: payments.length,
        byMethod,
        dailyRevenue: Object.entries(dailyRevenue).map(([date, amount]) => ({ date, amount }))
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create payment
router.post('/', protect, [
  body('booking').notEmpty(),
  body('amount').isNumeric(),
  body('method').isIn(['cash', 'card', 'mobile_banking', 'telebirr', 'cbe_birr', 'abyssinia'])
], validate, async (req, res) => {
  try {
    const { booking: bookingId, amount, method, transactionId, description } = req.body;
    
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    
    const payment = await Payment.create({
      booking: bookingId,
      customer: booking.customer,
      amount,
      method,
      transactionId,
      description,
      receivedBy: req.user._id
    });
    
    // Update booking payment status
    booking.paidAmount += amount;
    if (booking.paidAmount >= booking.totalAmount) {
      booking.paymentStatus = 'paid';
    } else if (booking.paidAmount > 0) {
      booking.paymentStatus = 'partial';
    }
    await booking.save();
    
    res.status(201).json({ success: true, data: payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Generate invoice PDF
router.get('/invoice/:bookingId', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId)
      .populate('customer')
      .populate('room');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    
    const payments = await Payment.find({ booking: req.params.bookingId });
    
    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${booking.bookingNumber}.pdf`);
    doc.pipe(res);
    
    // Header
    doc.fontSize(20).text('HOTEL INVOICE', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Invoice #: ${booking.bookingNumber}`);
    doc.text(`Date: ${new Date().toLocaleDateString()}`);
    doc.moveDown();
    
    // Customer info
    doc.text(`Guest: ${booking.customer.firstName} ${booking.customer.lastName}`);
    doc.text(`Email: ${booking.customer.email}`);
    doc.text(`Phone: ${booking.customer.phone}`);
    doc.moveDown();
    
    // Booking details
    doc.text(`Room: ${booking.room.roomNumber} (${booking.room.type})`);
    doc.text(`Check-in: ${new Date(booking.checkIn).toLocaleDateString()}`);
    doc.text(`Check-out: ${new Date(booking.checkOut).toLocaleDateString()}`);
    const nights = Math.ceil((new Date(booking.checkOut) - new Date(booking.checkIn)) / (1000 * 60 * 60 * 24));
    doc.text(`Nights: ${nights}`);
    doc.text(`Rate per night: $${booking.room.pricePerNight}`);
    doc.moveDown();
    
    // Totals
    doc.fontSize(14).text(`Total Amount: $${booking.totalAmount}`);
    doc.text(`Paid Amount: $${booking.paidAmount}`);
    doc.text(`Balance Due: $${booking.totalAmount - booking.paidAmount}`);
    
    doc.end();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Export report to Excel
router.get('/export/excel', protect, authorize('admin', 'manager'), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const start = startDate ? new Date(startDate) : new Date(new Date().setMonth(new Date().getMonth() - 1));
    const end = endDate ? new Date(endDate) : new Date();
    
    const payments = await Payment.find({ createdAt: { $gte: start, $lte: end } })
      .populate('booking', 'bookingNumber')
      .populate('customer', 'firstName lastName')
      .populate('receivedBy', 'name');
    
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Payments Report');
    
    worksheet.columns = [
      { header: 'Date', key: 'date', width: 15 },
      { header: 'Booking #', key: 'booking', width: 15 },
      { header: 'Customer', key: 'customer', width: 25 },
      { header: 'Amount', key: 'amount', width: 12 },
      { header: 'Method', key: 'method', width: 15 },
      { header: 'Status', key: 'status', width: 12 },
      { header: 'Received By', key: 'receivedBy', width: 20 }
    ];
    
    payments.forEach(p => {
      worksheet.addRow({
        date: p.createdAt.toLocaleDateString(),
        booking: p.booking?.bookingNumber || 'N/A',
        customer: p.customer ? `${p.customer.firstName} ${p.customer.lastName}` : 'N/A',
        amount: p.amount,
        method: p.method,
        status: p.status,
        receivedBy: p.receivedBy?.name || 'N/A'
      });
    });
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=payments-report-${Date.now()}.xlsx`);
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
