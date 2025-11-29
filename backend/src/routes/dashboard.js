const express = require('express');
const router = express.Router();
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Customer = require('../models/Customer');
const Staff = require('../models/Staff');
const { protect } = require('../middleware/auth');

// Get dashboard stats
router.get('/stats', protect, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // Room stats
    const totalRooms = await Room.countDocuments({ isActive: true });
    const occupiedRooms = await Room.countDocuments({ isActive: true, status: 'occupied' });
    const availableRooms = await Room.countDocuments({ isActive: true, status: 'available' });
    const maintenanceRooms = await Room.countDocuments({ isActive: true, status: 'maintenance' });
    
    // Today's bookings
    const todayBookings = await Booking.countDocuments({
      $or: [
        { checkIn: { $gte: today, $lt: tomorrow } },
        { checkOut: { $gte: today, $lt: tomorrow } }
      ]
    });
    
    const todayCheckIns = await Booking.countDocuments({
      checkIn: { $gte: today, $lt: tomorrow },
      status: { $in: ['confirmed', 'pending'] }
    });
    
    const todayCheckOuts = await Booking.countDocuments({
      checkOut: { $gte: today, $lt: tomorrow },
      status: 'checked_in'
    });
    
    // Revenue
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthlyPayments = await Payment.find({
      createdAt: { $gte: monthStart },
      status: 'completed'
    });
    const monthlyRevenue = monthlyPayments.reduce((sum, p) => sum + p.amount, 0);
    
    const todayPayments = await Payment.find({
      createdAt: { $gte: today, $lt: tomorrow },
      status: 'completed'
    });
    const todayRevenue = todayPayments.reduce((sum, p) => sum + p.amount, 0);
    
    // Customers
    const totalCustomers = await Customer.countDocuments();
    const vipCustomers = await Customer.countDocuments({ vipStatus: true });
    
    // Staff working today
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const todayDay = days[today.getDay()];
    const staffWorkingToday = await Staff.countDocuments({
      isActive: true,
      schedule: { $elemMatch: { day: todayDay, isOff: false } }
    });
    
    // Pending bookings
    const pendingBookings = await Booking.countDocuments({ status: 'pending' });
    
    // Outstanding balance
    const bookingsWithBalance = await Booking.find({
      status: { $nin: ['cancelled'] },
      $expr: { $lt: ['$paidAmount', '$totalAmount'] }
    });
    const outstandingBalance = bookingsWithBalance.reduce((sum, b) => sum + (b.totalAmount - b.paidAmount), 0);
    
    res.json({
      success: true,
      data: {
        rooms: { total: totalRooms, occupied: occupiedRooms, available: availableRooms, maintenance: maintenanceRooms },
        bookings: { today: todayBookings, checkIns: todayCheckIns, checkOuts: todayCheckOuts, pending: pendingBookings },
        revenue: { today: todayRevenue, monthly: monthlyRevenue, outstanding: outstandingBalance },
        customers: { total: totalCustomers, vip: vipCustomers },
        staffWorkingToday,
        occupancyRate: totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get revenue chart data
router.get('/revenue-chart', protect, async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const payments = await Payment.find({
      createdAt: { $gte: startDate },
      status: 'completed'
    });
    
    const dailyData = {};
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      dailyData[date.toISOString().split('T')[0]] = 0;
    }
    
    payments.forEach(p => {
      const date = p.createdAt.toISOString().split('T')[0];
      if (dailyData[date] !== undefined) {
        dailyData[date] += p.amount;
      }
    });
    
    const chartData = Object.entries(dailyData)
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));
    
    res.json({ success: true, data: chartData });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get booking trends
router.get('/booking-trends', protect, async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const bookings = await Booking.find({ createdAt: { $gte: startDate } });
    
    const dailyData = {};
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      dailyData[date.toISOString().split('T')[0]] = { total: 0, confirmed: 0, cancelled: 0 };
    }
    
    bookings.forEach(b => {
      const date = b.createdAt.toISOString().split('T')[0];
      if (dailyData[date]) {
        dailyData[date].total++;
        if (b.status === 'cancelled') dailyData[date].cancelled++;
        else dailyData[date].confirmed++;
      }
    });
    
    const chartData = Object.entries(dailyData)
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));
    
    res.json({ success: true, data: chartData });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get room type distribution
router.get('/room-distribution', protect, async (req, res) => {
  try {
    const distribution = await Room.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$type', count: { $sum: 1 }, occupied: { $sum: { $cond: [{ $eq: ['$status', 'occupied'] }, 1, 0] } } } }
    ]);
    res.json({ success: true, data: distribution });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
