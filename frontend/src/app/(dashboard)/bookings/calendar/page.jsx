'use client';
import { useState, useEffect } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import toast from 'react-hot-toast';
import { bookingsAPI } from '@/lib/api';
import Header from '@/components/layout/Header';
import { Button, Card, CardBody, Badge, Loading } from '@/components/ui';
import Link from 'next/link';

const statusColors = {
  pending: 'bg-yellow-200 dark:bg-yellow-900/50',
  confirmed: 'bg-blue-200 dark:bg-blue-900/50',
  checked_in: 'bg-green-200 dark:bg-green-900/50',
};

export default function BookingCalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      const res = await bookingsAPI.getCalendar({
        month: currentDate.getMonth() + 1,
        year: currentDate.getFullYear()
      });
      setBookings(res.data.data);
    } catch (error) {
      toast.error('Failed to fetch calendar data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBookings(); }, [currentDate]);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getBookingsForDay = (day) => {
    return bookings.filter(b => {
      const checkIn = new Date(b.checkIn);
      const checkOut = new Date(b.checkOut);
      return day >= checkIn && day <= checkOut;
    });
  };

  return (
    <div className="flex-1">
      <Header title="Booking Calendar" />
      <div className="p-6">
        <Card>
          <CardBody>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <Button variant="secondary" onClick={() => setCurrentDate(subMonths(currentDate, 1))}>
                  <FiChevronLeft />
                </Button>
                <h2 className="text-xl font-semibold">{format(currentDate, 'MMMM yyyy')}</h2>
                <Button variant="secondary" onClick={() => setCurrentDate(addMonths(currentDate, 1))}>
                  <FiChevronRight />
                </Button>
              </div>
              <div className="flex gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-yellow-200 rounded"></div>
                  <span className="text-sm">Pending</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-blue-200 rounded"></div>
                  <span className="text-sm">Confirmed</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-200 rounded"></div>
                  <span className="text-sm">Checked In</span>
                </div>
              </div>
            </div>

            {loading ? <Loading /> : (
              <>
                <div className="grid grid-cols-7 gap-1 mb-2">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">{day}</div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {Array(monthStart.getDay()).fill(null).map((_, i) => (
                    <div key={`empty-${i}`} className="min-h-[100px] bg-gray-50 dark:bg-gray-800/50 rounded"></div>
                  ))}
                  
                  {days.map(day => {
                    const dayBookings = getBookingsForDay(day);
                    const isToday = isSameDay(day, new Date());
                    
                    return (
                      <div key={day.toISOString()} className={`min-h-[100px] p-2 border rounded ${isToday ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-gray-700'}`}>
                        <div className={`text-sm font-medium mb-1 ${isToday ? 'text-primary-600' : ''}`}>
                          {format(day, 'd')}
                        </div>
                        <div className="space-y-1">
                          {dayBookings.slice(0, 3).map(booking => (
                            <div key={booking._id} className={`text-xs p-1 rounded truncate ${statusColors[booking.status]}`} title={`${booking.room?.roomNumber} - ${booking.customer?.firstName}`}>
                              {booking.room?.roomNumber}
                            </div>
                          ))}
                          {dayBookings.length > 3 && (
                            <div className="text-xs text-gray-500">+{dayBookings.length - 3} more</div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            <div className="mt-6 flex justify-center">
              <Link href="/bookings">
                <Button variant="secondary">Back to Bookings List</Button>
              </Link>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
