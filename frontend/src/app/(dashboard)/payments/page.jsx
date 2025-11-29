'use client';
import { useState, useEffect } from 'react';
import { FiPlus, FiDownload, FiFileText, FiDollarSign, FiCreditCard, FiSmartphone } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { paymentsAPI, bookingsAPI } from '@/lib/api';
import Header from '@/components/layout/Header';
import { Button, Input, Select, Card, CardBody, Badge, Modal, Loading } from '@/components/ui';
import { useForm } from 'react-hook-form';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const paymentMethods = [
  { value: 'cash', label: 'Cash', icon: FiDollarSign },
  { value: 'card', label: 'Card', icon: FiCreditCard },
  { value: 'mobile_banking', label: 'Mobile Banking', icon: FiSmartphone },
  { value: 'telebirr', label: 'Telebirr', icon: FiSmartphone },
  { value: 'cbe_birr', label: 'CBE Birr', icon: FiSmartphone },
  { value: 'abyssinia', label: 'Abyssinia', icon: FiCreditCard },
];

const statusColors = { pending: 'warning', completed: 'success', failed: 'danger', refunded: 'info' };
const COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#8b5cf6', '#ec4899'];

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [report, setReport] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [filters, setFilters] = useState({ method: '', startDate: '', endDate: '' });
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchData = async () => {
    try {
      const [paymentsRes, reportRes, bookingsRes] = await Promise.all([
        paymentsAPI.getAll(filters),
        paymentsAPI.getReport(filters),
        bookingsAPI.getAll({ status: 'checked_in' })
      ]);
      setPayments(paymentsRes.data.data);
      setReport(reportRes.data.data);
      setBookings(bookingsRes.data.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [filters]);

  const onSubmit = async (data) => {
    try {
      await paymentsAPI.create(data);
      toast.success('Payment recorded');
      setModalOpen(false);
      reset();
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to record payment');
    }
  };

  const exportExcel = async () => {
    try {
      const res = await paymentsAPI.exportExcel(filters);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `payments-report-${Date.now()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report exported');
    } catch (error) {
      toast.error('Failed to export report');
    }
  };

  // Prepare pie chart data
  const pieData = report?.byMethod ? Object.entries(report.byMethod).map(([name, value]) => ({ name: name.replace('_', ' '), value })) : [];

  return (
    <div className="flex-1 min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header title="Payments & Finance" />
      <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6">
        {/* Summary Cards */}
        {report && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <Card className="p-3 sm:p-4 bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
              <div className="flex items-center gap-3">
                <div className="p-2 sm:p-3 rounded-xl bg-white/20">
                  <FiDollarSign className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <p className="text-lg sm:text-2xl font-bold">${report.totalRevenue?.toLocaleString()}</p>
                  <p className="text-green-100 text-xs sm:text-sm">Total Revenue</p>
                </div>
              </div>
            </Card>
            <Card className="p-3 sm:p-4 bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
              <div className="flex items-center gap-3">
                <div className="p-2 sm:p-3 rounded-xl bg-white/20">
                  <FiFileText className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <p className="text-lg sm:text-2xl font-bold">{report.totalTransactions}</p>
                  <p className="text-blue-100 text-xs sm:text-sm">Transactions</p>
                </div>
              </div>
            </Card>
            <Card className="p-3 sm:p-4 bg-gradient-to-br from-amber-500 to-amber-600 text-white border-0">
              <div>
                <p className="text-lg sm:text-2xl font-bold">${report.byMethod?.cash?.toLocaleString() || 0}</p>
                <p className="text-amber-100 text-xs sm:text-sm">Cash Payments</p>
              </div>
            </Card>
            <Card className="p-3 sm:p-4 bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
              <div>
                <p className="text-lg sm:text-2xl font-bold">${report.byMethod?.telebirr?.toLocaleString() || 0}</p>
                <p className="text-purple-100 text-xs sm:text-sm">Telebirr</p>
              </div>
            </Card>
          </div>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Revenue Chart */}
          {report?.dailyRevenue?.length > 0 && (
            <Card className="overflow-hidden">
              <CardBody className="p-3 sm:p-6">
                <h3 className="text-base sm:text-lg font-semibold mb-4 text-gray-900 dark:text-white">Daily Revenue</h3>
                <div className="h-48 sm:h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={report.dailyRevenue}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardBody>
            </Card>
          )}

          {/* Payment Methods Pie Chart */}
          {pieData.length > 0 && (
            <Card className="overflow-hidden">
              <CardBody className="p-3 sm:p-6">
                <h3 className="text-base sm:text-lg font-semibold mb-4 text-gray-900 dark:text-white">Payment Methods</h3>
                <div className="h-48 sm:h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius="70%" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                        {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardBody>
            </Card>
          )}
        </div>

        {/* Payments Table */}
        <Card>
          <CardBody className="p-3 sm:p-4 lg:p-6">
            <div className="flex flex-col gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="flex flex-wrap gap-2 sm:gap-3">
                <Select 
                  options={[{ value: '', label: 'All Methods' }, ...paymentMethods.map(m => ({ value: m.value, label: m.label }))]} 
                  value={filters.method} 
                  onChange={(e) => setFilters({ ...filters, method: e.target.value })} 
                  className="w-full sm:w-36" 
                />
                <Input 
                  type="date" 
                  value={filters.startDate} 
                  onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} 
                  className="w-full sm:w-36" 
                  placeholder="Start Date"
                />
                <Input 
                  type="date" 
                  value={filters.endDate} 
                  onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} 
                  className="w-full sm:w-36" 
                  placeholder="End Date"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-2 sm:justify-end">
                <Button variant="secondary" onClick={exportExcel} className="w-full sm:w-auto">
                  <FiDownload className="mr-2" /> Export Excel
                </Button>
                <Button onClick={() => { reset(); setModalOpen(true); }} className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700">
                  <FiPlus className="mr-2" /> Record Payment
                </Button>
              </div>
            </div>

            {loading ? <Loading /> : (
              <>
                {/* Mobile Card View */}
                <div className="sm:hidden space-y-3">
                  {payments.map((payment) => (
                    <Card key={payment._id} className="p-3">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-mono text-xs text-gray-500">{payment.booking?.bookingNumber}</p>
                          <p className="font-semibold">{payment.customer?.firstName} {payment.customer?.lastName}</p>
                        </div>
                        <Badge variant={statusColors[payment.status]}>{payment.status}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <div className="text-sm">
                          <p className="text-gray-500 capitalize">{payment.method?.replace('_', ' ')}</p>
                          <p className="text-xs text-gray-400">{new Date(payment.createdAt).toLocaleDateString()}</p>
                        </div>
                        <p className="text-lg font-bold text-green-600">${payment.amount}</p>
                      </div>
                    </Card>
                  ))}
                </div>

                {/* Desktop Table View */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>
                        <th className="px-3 lg:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                        <th className="px-3 lg:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Booking</th>
                        <th className="px-3 lg:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden lg:table-cell">Customer</th>
                        <th className="px-3 lg:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                        <th className="px-3 lg:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Method</th>
                        <th className="px-3 lg:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {payments.map((payment) => (
                        <tr key={payment._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                          <td className="px-3 lg:px-4 py-3 text-sm">{new Date(payment.createdAt).toLocaleDateString()}</td>
                          <td className="px-3 lg:px-4 py-3 font-mono text-xs sm:text-sm">{payment.booking?.bookingNumber}</td>
                          <td className="px-3 lg:px-4 py-3 hidden lg:table-cell">{payment.customer?.firstName} {payment.customer?.lastName}</td>
                          <td className="px-3 lg:px-4 py-3 font-bold text-green-600">${payment.amount}</td>
                          <td className="px-3 lg:px-4 py-3 capitalize text-sm">{payment.method?.replace('_', ' ')}</td>
                          <td className="px-3 lg:px-4 py-3"><Badge variant={statusColors[payment.status]}>{payment.status}</Badge></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {payments.length === 0 && (
                  <div className="text-center py-12">
                    <FiDollarSign className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No payments found</p>
                  </div>
                )}
              </>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Record Payment Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Record Payment">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Select 
            label="Booking" 
            options={bookings.map(b => ({ value: b._id, label: `${b.bookingNumber} - ${b.customer?.firstName} ${b.customer?.lastName} (Due: $${b.totalAmount - b.paidAmount})` }))} 
            placeholder="Select booking" 
            {...register('booking', { required: 'Required' })} 
            error={errors.booking?.message} 
          />
          <Input 
            label="Amount ($)" 
            type="number" 
            step="0.01" 
            {...register('amount', { required: 'Required', min: { value: 0.01, message: 'Min $0.01' } })} 
            error={errors.amount?.message} 
          />
          <Select 
            label="Payment Method" 
            options={paymentMethods.map(m => ({ value: m.value, label: m.label }))} 
            {...register('method', { required: 'Required' })} 
            error={errors.method?.message} 
          />
          <Input label="Transaction ID (optional)" {...register('transactionId')} placeholder="For mobile/card payments" />
          <Input label="Description (optional)" {...register('description')} placeholder="Any notes..." />
          <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)} className="w-full sm:w-auto">Cancel</Button>
            <Button type="submit" className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700">Record Payment</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
