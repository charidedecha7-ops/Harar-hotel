'use client';
import { useState, useEffect } from 'react';
import { FiPlus, FiEye, FiLogIn, FiLogOut, FiX, FiDownload, FiCalendar, FiUser } from 'react-icons/fi';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { bookingsAPI, roomsAPI, customersAPI, paymentsAPI } from '@/lib/api';
import Header from '@/components/layout/Header';
import { Button, Input, Select, Card, CardBody, Badge, Modal, Loading } from '@/components/ui';
import { useForm } from 'react-hook-form';

const statusColors = { pending: 'warning', confirmed: 'info', checked_in: 'success', checked_out: 'gray', cancelled: 'danger' };
const paymentMethods = [
  { value: 'cash', label: 'Cash' },
  { value: 'card', label: 'Card' },
  { value: 'mobile_banking', label: 'Mobile Banking' },
  { value: 'telebirr', label: 'Telebirr' },
  { value: 'cbe_birr', label: 'CBE Birr' },
];

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailModal, setDetailModal] = useState(null);
  const [filters, setFilters] = useState({ status: '' });
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchData = async () => {
    try {
      const [bookingsRes, roomsRes, customersRes] = await Promise.all([
        bookingsAPI.getAll(filters),
        roomsAPI.getAll({ status: 'available' }),
        customersAPI.getAll()
      ]);
      setBookings(bookingsRes.data.data);
      setRooms(roomsRes.data.data);
      setCustomers(customersRes.data.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [filters]);

  const openModal = () => {
    reset({ customer: '', room: '', checkIn: '', checkOut: '', adults: 1, children: 0, paymentMethod: 'cash', specialRequests: '' });
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      await bookingsAPI.create({
        customer: data.customer,
        room: data.room,
        checkIn: data.checkIn,
        checkOut: data.checkOut,
        guests: { adults: parseInt(data.adults), children: parseInt(data.children) },
        paymentMethod: data.paymentMethod,
        specialRequests: data.specialRequests
      });
      toast.success('Booking created');
      setModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create booking');
    }
  };

  const handleCheckIn = async (id) => {
    try {
      await bookingsAPI.checkIn(id);
      toast.success('Guest checked in');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Check-in failed');
    }
  };

  const handleCheckOut = async (id) => {
    try {
      await bookingsAPI.checkOut(id);
      toast.success('Guest checked out');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Check-out failed');
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    try {
      await bookingsAPI.cancel(id);
      toast.success('Booking cancelled');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Cancellation failed');
    }
  };

  const downloadInvoice = async (bookingId) => {
    try {
      const res = await paymentsAPI.getInvoice(bookingId);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${bookingId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error('Failed to download invoice');
    }
  };

  const viewDetails = async (id) => {
    try {
      const res = await bookingsAPI.getOne(id);
      setDetailModal(res.data.data);
    } catch (error) {
      toast.error('Failed to fetch booking details');
    }
  };

  return (
    <div className="flex-1 min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header title="Bookings" />
      <div className="p-3 sm:p-4 lg:p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6">
          <Card className="p-3 sm:p-4 bg-gradient-to-br from-amber-500 to-amber-600 text-white border-0">
            <p className="text-xl sm:text-2xl font-bold">{bookings.length}</p>
            <p className="text-amber-100 text-xs sm:text-sm">Total Bookings</p>
          </Card>
          <Card className="p-3 sm:p-4 bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
            <p className="text-xl sm:text-2xl font-bold">{bookings.filter(b => b.status === 'checked_in').length}</p>
            <p className="text-green-100 text-xs sm:text-sm">Checked In</p>
          </Card>
          <Card className="p-3 sm:p-4 bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
            <p className="text-xl sm:text-2xl font-bold">{bookings.filter(b => b.status === 'confirmed').length}</p>
            <p className="text-blue-100 text-xs sm:text-sm">Confirmed</p>
          </Card>
          <Card className="p-3 sm:p-4 bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0">
            <p className="text-xl sm:text-2xl font-bold">{bookings.filter(b => b.status === 'pending').length}</p>
            <p className="text-orange-100 text-xs sm:text-sm">Pending</p>
          </Card>
        </div>

        <Card>
          <CardBody className="p-3 sm:p-4 lg:p-6">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-4 sm:mb-6 justify-between">
              <div className="flex flex-wrap gap-2 sm:gap-3">
                <Select 
                  options={[{ value: '', label: 'All Status' }, { value: 'pending', label: 'Pending' }, { value: 'confirmed', label: 'Confirmed' }, { value: 'checked_in', label: 'Checked In' }, { value: 'checked_out', label: 'Checked Out' }, { value: 'cancelled', label: 'Cancelled' }]} 
                  value={filters.status} 
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })} 
                  className="w-full sm:w-40" 
                />
                <Link href="/bookings/calendar">
                  <Button variant="secondary" className="w-full sm:w-auto">
                    <FiCalendar className="mr-2" /> Calendar
                  </Button>
                </Link>
              </div>
              <Button onClick={openModal} className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700">
                <FiPlus className="mr-2" /> New Booking
              </Button>
            </div>

            {loading ? <Loading /> : (
              <>
                {/* Mobile Card View */}
                <div className="sm:hidden space-y-3">
                  {bookings.map((booking) => (
                    <Card key={booking._id} className="p-3">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-mono text-xs text-gray-500">{booking.bookingNumber}</p>
                          <p className="font-semibold">{booking.customer?.firstName} {booking.customer?.lastName}</p>
                        </div>
                        <Badge variant={statusColors[booking.status]}>{booking.status.replace('_', ' ')}</Badge>
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        <p>Room {booking.room?.roomNumber} • {booking.room?.type}</p>
                        <p>{new Date(booking.checkIn).toLocaleDateString()} - {new Date(booking.checkOut).toLocaleDateString()}</p>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t dark:border-gray-700">
                        <p className="font-bold text-amber-600">${booking.totalAmount}</p>
                        <div className="flex gap-1">
                          <button onClick={() => viewDetails(booking._id)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><FiEye className="w-4 h-4" /></button>
                          {(booking.status === 'pending' || booking.status === 'confirmed') && (
                            <button onClick={() => handleCheckIn(booking._id)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><FiLogIn className="w-4 h-4 text-green-600" /></button>
                          )}
                          {booking.status === 'checked_in' && (
                            <button onClick={() => handleCheckOut(booking._id)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><FiLogOut className="w-4 h-4 text-blue-600" /></button>
                          )}
                          <button onClick={() => downloadInvoice(booking._id)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><FiDownload className="w-4 h-4" /></button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>

                {/* Desktop Table View */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>
                        <th className="px-3 lg:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Booking</th>
                        <th className="px-3 lg:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guest</th>
                        <th className="px-3 lg:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden lg:table-cell">Room</th>
                        <th className="px-3 lg:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dates</th>
                        <th className="px-3 lg:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                        <th className="px-3 lg:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-3 lg:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {bookings.map((booking) => (
                        <tr key={booking._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                          <td className="px-3 lg:px-4 py-3 font-mono text-xs sm:text-sm">{booking.bookingNumber}</td>
                          <td className="px-3 lg:px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center">
                                <FiUser className="w-4 h-4 text-amber-600" />
                              </div>
                              <span className="text-sm">{booking.customer?.firstName} {booking.customer?.lastName}</span>
                            </div>
                          </td>
                          <td className="px-3 lg:px-4 py-3 hidden lg:table-cell">
                            <span className="text-sm">{booking.room?.roomNumber}</span>
                            <span className="text-xs text-gray-500 ml-1">({booking.room?.type})</span>
                          </td>
                          <td className="px-3 lg:px-4 py-3 text-xs sm:text-sm">
                            <div>{new Date(booking.checkIn).toLocaleDateString()}</div>
                            <div className="text-gray-500">{new Date(booking.checkOut).toLocaleDateString()}</div>
                          </td>
                          <td className="px-3 lg:px-4 py-3">
                            <span className="font-semibold text-amber-600">${booking.totalAmount}</span>
                            <span className="text-xs text-gray-500 block">Paid: ${booking.paidAmount}</span>
                          </td>
                          <td className="px-3 lg:px-4 py-3"><Badge variant={statusColors[booking.status]}>{booking.status.replace('_', ' ')}</Badge></td>
                          <td className="px-3 lg:px-4 py-3">
                            <div className="flex gap-1">
                              <button onClick={() => viewDetails(booking._id)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" title="View"><FiEye className="w-4 h-4" /></button>
                              {(booking.status === 'pending' || booking.status === 'confirmed') && (
                                <button onClick={() => handleCheckIn(booking._id)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" title="Check In"><FiLogIn className="w-4 h-4 text-green-600" /></button>
                              )}
                              {booking.status === 'checked_in' && (
                                <button onClick={() => handleCheckOut(booking._id)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" title="Check Out"><FiLogOut className="w-4 h-4 text-blue-600" /></button>
                              )}
                              <button onClick={() => downloadInvoice(booking._id)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" title="Invoice"><FiDownload className="w-4 h-4" /></button>
                              {booking.status !== 'checked_in' && booking.status !== 'checked_out' && booking.status !== 'cancelled' && (
                                <button onClick={() => handleCancel(booking._id)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" title="Cancel"><FiX className="w-4 h-4 text-red-600" /></button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {bookings.length === 0 && (
                  <div className="text-center py-12">
                    <FiCalendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No bookings found</p>
                  </div>
                )}
              </>
            )}
          </CardBody>
        </Card>
      </div>

      {/* New Booking Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New Booking" size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Select label="Customer" options={customers.map(c => ({ value: c._id, label: `${c.firstName} ${c.lastName}` }))} placeholder="Select customer" {...register('customer', { required: 'Required' })} error={errors.customer?.message} />
          <Select label="Room" options={rooms.map(r => ({ value: r._id, label: `${r.roomNumber} - ${r.type} ($${r.pricePerNight}/night)` }))} placeholder="Select room" {...register('room', { required: 'Required' })} error={errors.room?.message} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Check-in Date" type="date" {...register('checkIn', { required: 'Required' })} error={errors.checkIn?.message} />
            <Input label="Check-out Date" type="date" {...register('checkOut', { required: 'Required' })} error={errors.checkOut?.message} />
            <Input label="Adults" type="number" min="1" {...register('adults')} />
            <Input label="Children" type="number" min="0" {...register('children')} />
          </div>
          <Select label="Payment Method" options={paymentMethods} {...register('paymentMethod')} />
          <Input label="Special Requests" {...register('specialRequests')} placeholder="Any special requests..." />
          <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)} className="w-full sm:w-auto">Cancel</Button>
            <Button type="submit" className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700">Create Booking</Button>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal isOpen={!!detailModal} onClose={() => setDetailModal(null)} title="Booking Details" size="lg">
        {detailModal && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
              <div>
                <p className="text-sm text-gray-500">Booking Number</p>
                <p className="text-xl font-bold text-amber-600">{detailModal.bookingNumber}</p>
              </div>
              <Badge variant={statusColors[detailModal.status]} className="text-sm">{detailModal.status.replace('_', ' ')}</Badge>
            </div>
            {detailModal.qrCode && (
              <div className="flex justify-center">
                <img src={detailModal.qrCode} alt="QR Code" className="w-24 h-24 sm:w-32 sm:h-32" />
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div><p className="text-sm text-gray-500">Guest</p><p className="font-semibold">{detailModal.customer?.firstName} {detailModal.customer?.lastName}</p></div>
              <div><p className="text-sm text-gray-500">Room</p><p>{detailModal.room?.roomNumber} ({detailModal.room?.type})</p></div>
              <div><p className="text-sm text-gray-500">Check-in</p><p>{new Date(detailModal.checkIn).toLocaleDateString()}</p></div>
              <div><p className="text-sm text-gray-500">Check-out</p><p>{new Date(detailModal.checkOut).toLocaleDateString()}</p></div>
              <div><p className="text-sm text-gray-500">Total Amount</p><p className="font-semibold text-amber-600">${detailModal.totalAmount}</p></div>
              <div><p className="text-sm text-gray-500">Paid Amount</p><p>${detailModal.paidAmount}</p></div>
            </div>
            {detailModal.specialRequests && <div><p className="text-sm text-gray-500">Special Requests</p><p className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg text-sm">{detailModal.specialRequests}</p></div>}
          </div>
        )}
      </Modal>
    </div>
  );
}
