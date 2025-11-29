'use client';
import { useState, useEffect } from 'react';
import { FiHome, FiUsers, FiCalendar, FiDollarSign, FiTrendingUp, FiUserCheck, FiAlertCircle, FiSun, FiMoon } from 'react-icons/fi';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { dashboardAPI } from '@/lib/api';
import Header from '@/components/layout/Header';
import { Card, CardBody, Loading } from '@/components/ui';

const COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#ef4444'];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [revenueData, setRevenueData] = useState([]);
  const [bookingTrends, setBookingTrends] = useState([]);
  const [roomDist, setRoomDist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, revenueRes, trendsRes, distRes] = await Promise.all([
          dashboardAPI.getStats(),
          dashboardAPI.getRevenueChart({ period: 14 }),
          dashboardAPI.getBookingTrends({ period: 14 }),
          dashboardAPI.getRoomDistribution()
        ]);
        setStats(statsRes.data.data);
        setRevenueData(revenueRes.data.data);
        setBookingTrends(trendsRes.data.data);
        setRoomDist(distRes.data.data);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="flex-1"><Header title="Dashboard" /><Loading /></div>;

  const statCards = [
    { label: 'Total Rooms', value: stats?.rooms?.total || 0, icon: FiHome, color: 'from-amber-500 to-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20' },
    { label: 'Occupied', value: stats?.rooms?.occupied || 0, icon: FiHome, color: 'from-green-500 to-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
    { label: 'Available', value: stats?.rooms?.available || 0, icon: FiHome, color: 'from-blue-500 to-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { label: 'Today Check-ins', value: stats?.bookings?.checkIns || 0, icon: FiCalendar, color: 'from-purple-500 to-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20' },
  ];

  return (
    <div className="flex-1 min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header title="Dashboard" />
      
      <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-500 to-amber-700 p-4 sm:p-6 lg:p-8 text-white">
          <div className="absolute right-0 top-0 w-32 sm:w-48 lg:w-64 h-full opacity-20">
            <img src="https://images.unsplash.com/photo-1582719508461-905c673771fd?w=400&q=80" alt="" className="w-full h-full object-cover" />
          </div>
          <div className="relative z-10">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-2">Welcome to Harar Grand Hotel</h2>
            <p className="text-amber-100 text-sm sm:text-base mb-4">ወደ ሐረር ግራንድ ሆቴል እንኳን ደህና መጡ</p>
            <div className="flex flex-wrap gap-4 sm:gap-6 text-sm">
              <div>
                <p className="text-2xl sm:text-3xl font-bold">{stats?.occupancyRate || 0}%</p>
                <p className="text-amber-200 text-xs sm:text-sm">Occupancy Rate</p>
              </div>
              <div className="w-px bg-white/30 hidden sm:block" />
              <div>
                <p className="text-2xl sm:text-3xl font-bold">{stats?.bookings?.today || 0}</p>
                <p className="text-amber-200 text-xs sm:text-sm">Today's Bookings</p>
              </div>
              <div className="w-px bg-white/30 hidden sm:block" />
              <div>
                <p className="text-2xl sm:text-3xl font-bold">${stats?.revenue?.today?.toLocaleString() || 0}</p>
                <p className="text-amber-200 text-xs sm:text-sm">Today's Revenue</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {statCards.map((stat, i) => (
            <Card key={i} className={`p-3 sm:p-4 ${stat.bg} border-0`}>
              <div className="flex items-center gap-2 sm:gap-4">
                <div className={`p-2 sm:p-3 rounded-xl bg-gradient-to-br ${stat.color} shadow-lg`}>
                  <stat.icon className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                </div>
                <div>
                  <p className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                  <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Revenue Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <Card className="p-3 sm:p-4 bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="p-2 sm:p-3 rounded-xl bg-white/20">
                <FiDollarSign className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold">${stats?.revenue?.today?.toLocaleString() || 0}</p>
                <p className="text-green-100 text-xs sm:text-sm">Today's Revenue</p>
              </div>
            </div>
          </Card>
          <Card className="p-3 sm:p-4 bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="p-2 sm:p-3 rounded-xl bg-white/20">
                <FiTrendingUp className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold">${stats?.revenue?.monthly?.toLocaleString() || 0}</p>
                <p className="text-blue-100 text-xs sm:text-sm">Monthly Revenue</p>
              </div>
            </div>
          </Card>
          <Card className="p-3 sm:p-4 bg-gradient-to-br from-red-500 to-red-600 text-white border-0">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="p-2 sm:p-3 rounded-xl bg-white/20">
                <FiAlertCircle className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold">${stats?.revenue?.outstanding?.toLocaleString() || 0}</p>
                <p className="text-red-100 text-xs sm:text-sm">Outstanding</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <Card className="overflow-hidden">
            <CardBody className="p-3 sm:p-6">
              <h3 className="text-base sm:text-lg font-semibold mb-4 text-gray-900 dark:text-white">Revenue Trend (14 Days)</h3>
              <div className="h-48 sm:h-64 lg:h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="amount" stroke="#f59e0b" strokeWidth={3} dot={{ fill: '#f59e0b' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardBody>
          </Card>

          <Card className="overflow-hidden">
            <CardBody className="p-3 sm:p-6">
              <h3 className="text-base sm:text-lg font-semibold mb-4 text-gray-900 dark:text-white">Booking Trends</h3>
              <div className="h-48 sm:h-64 lg:h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bookingTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="confirmed" fill="#10b981" name="Confirmed" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="cancelled" fill="#ef4444" name="Cancelled" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Occupancy Gauge */}
          <Card className="overflow-hidden">
            <CardBody className="p-3 sm:p-6">
              <h3 className="text-base sm:text-lg font-semibold mb-4 text-gray-900 dark:text-white">Occupancy Rate</h3>
              <div className="flex items-center justify-center py-4">
                <div className="relative w-36 h-36 sm:w-48 sm:h-48">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="50%" cy="50%" r="45%" stroke="#e5e7eb" strokeWidth="12" fill="none" />
                    <circle cx="50%" cy="50%" r="45%" stroke="url(#gradient)" strokeWidth="12" fill="none"
                      strokeDasharray={`${(stats?.occupancyRate || 0) * 2.83} 283`} strokeLinecap="round" />
                    <defs>
                      <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#f59e0b" />
                        <stop offset="100%" stopColor="#d97706" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">{stats?.occupancyRate || 0}%</span>
                    <span className="text-xs sm:text-sm text-gray-500">Occupied</span>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Room Distribution */}
          <Card className="overflow-hidden">
            <CardBody className="p-3 sm:p-6">
              <h3 className="text-base sm:text-lg font-semibold mb-4 text-gray-900 dark:text-white">Room Distribution</h3>
              <div className="h-48 sm:h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie 
                      data={roomDist} 
                      dataKey="count" 
                      nameKey="_id" 
                      cx="50%" 
                      cy="50%" 
                      outerRadius="70%" 
                      label={({ _id, count }) => `${_id}: ${count}`}
                      labelLine={false}
                    >
                      {roomDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-2 sm:gap-4 mt-4">
                {roomDist.map((item, i) => (
                  <div key={item._id} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 capitalize">{item._id}</span>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Quick Stats Footer */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 sm:p-4 text-center shadow-sm">
            <FiUsers className="w-6 h-6 sm:w-8 sm:h-8 text-amber-500 mx-auto mb-2" />
            <p className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">{stats?.customers?.total || 0}</p>
            <p className="text-xs text-gray-500">Total Guests</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 sm:p-4 text-center shadow-sm">
            <FiUserCheck className="w-6 h-6 sm:w-8 sm:h-8 text-green-500 mx-auto mb-2" />
            <p className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">{stats?.staffWorkingToday || 0}</p>
            <p className="text-xs text-gray-500">Staff Today</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 sm:p-4 text-center shadow-sm">
            <FiCalendar className="w-6 h-6 sm:w-8 sm:h-8 text-blue-500 mx-auto mb-2" />
            <p className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">{stats?.bookings?.checkOuts || 0}</p>
            <p className="text-xs text-gray-500">Check-outs Today</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 sm:p-4 text-center shadow-sm">
            <FiAlertCircle className="w-6 h-6 sm:w-8 sm:h-8 text-orange-500 mx-auto mb-2" />
            <p className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">{stats?.bookings?.pending || 0}</p>
            <p className="text-xs text-gray-500">Pending</p>
          </div>
        </div>
      </div>
    </div>
  );
}
