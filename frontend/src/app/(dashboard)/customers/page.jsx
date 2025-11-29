'use client';
import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiEye, FiSearch, FiStar, FiUser, FiPhone, FiMail } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { customersAPI } from '@/lib/api';
import Header from '@/components/layout/Header';
import { Button, Input, Select, Card, CardBody, Badge, Modal, Loading } from '@/components/ui';
import { useForm } from 'react-hook-form';

const idTypes = [
  { value: 'passport', label: 'Passport' },
  { value: 'national_id', label: 'National ID' },
  { value: 'driving_license', label: 'Driving License' },
];

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailModal, setDetailModal] = useState(null);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchCustomers = async () => {
    try {
      const res = await customersAPI.getAll({ search });
      setCustomers(res.data.data);
    } catch (error) {
      toast.error('Failed to fetch customers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCustomers(); }, [search]);

  const openModal = (customer = null) => {
    setEditingCustomer(customer);
    reset(customer || { firstName: '', lastName: '', email: '', phone: '', idType: 'passport', idNumber: '', specialRequests: '' });
    setModalOpen(true);
  };

  const viewDetails = async (id) => {
    try {
      const res = await customersAPI.getOne(id);
      setDetailModal(res.data.data);
    } catch (error) {
      toast.error('Failed to fetch customer details');
    }
  };

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      Object.keys(data).forEach(key => {
        if (key === 'idProof' && data[key]?.[0]) formData.append('idProof', data[key][0]);
        else if (key !== 'idProof') formData.append(key, data[key]);
      });

      if (editingCustomer) {
        await customersAPI.update(editingCustomer._id, formData);
        toast.success('Customer updated');
      } else {
        await customersAPI.create(formData);
        toast.success('Customer created');
      }
      setModalOpen(false);
      fetchCustomers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  return (
    <div className="flex-1 min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header title="Customers" />
      <div className="p-3 sm:p-4 lg:p-6">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6">
          <Card className="p-3 sm:p-4 bg-gradient-to-br from-amber-500 to-amber-600 text-white border-0">
            <p className="text-xl sm:text-2xl font-bold">{customers.length}</p>
            <p className="text-amber-100 text-xs sm:text-sm">Total Customers</p>
          </Card>
          <Card className="p-3 sm:p-4 bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
            <p className="text-xl sm:text-2xl font-bold">{customers.filter(c => c.vipStatus).length}</p>
            <p className="text-purple-100 text-xs sm:text-sm">VIP Guests</p>
          </Card>
          <Card className="p-3 sm:p-4 bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
            <p className="text-xl sm:text-2xl font-bold">{customers.reduce((sum, c) => sum + c.totalStays, 0)}</p>
            <p className="text-green-100 text-xs sm:text-sm">Total Stays</p>
          </Card>
          <Card className="p-3 sm:p-4 bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
            <p className="text-xl sm:text-2xl font-bold">${customers.reduce((sum, c) => sum + c.totalSpent, 0).toLocaleString()}</p>
            <p className="text-blue-100 text-xs sm:text-sm">Total Revenue</p>
          </Card>
        </div>

        <Card>
          <CardBody className="p-3 sm:p-4 lg:p-6">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-4 sm:mb-6 justify-between">
              <div className="flex flex-wrap gap-2 sm:gap-3 items-center">
                <div className="relative flex-1 sm:flex-none">
                  <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input 
                    placeholder="Search customers..." 
                    value={search} 
                    onChange={(e) => setSearch(e.target.value)} 
                    className="pl-10 w-full sm:w-64" 
                  />
                </div>
                <div className="hidden sm:flex gap-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                  <button onClick={() => setViewMode('grid')} className={`px-3 py-1.5 rounded-md text-sm ${viewMode === 'grid' ? 'bg-white dark:bg-gray-600 shadow' : ''}`}>Grid</button>
                  <button onClick={() => setViewMode('list')} className={`px-3 py-1.5 rounded-md text-sm ${viewMode === 'list' ? 'bg-white dark:bg-gray-600 shadow' : ''}`}>List</button>
                </div>
              </div>
              <Button onClick={() => openModal()} className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700">
                <FiPlus className="mr-2" /> Add Customer
              </Button>
            </div>

            {loading ? <Loading /> : (
              <>
                {/* Grid View */}
                {viewMode === 'grid' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {customers.map((customer) => (
                      <Card key={customer._id} className="overflow-hidden hover:shadow-xl transition-shadow">
                        <div className="p-4">
                          <div className="flex items-start gap-3 mb-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                              {customer.firstName[0]}{customer.lastName[0]}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                                  {customer.firstName} {customer.lastName}
                                </h3>
                                {customer.vipStatus && <FiStar className="w-4 h-4 text-amber-500 flex-shrink-0" />}
                              </div>
                              <p className="text-xs text-gray-500 truncate">{customer.email}</p>
                            </div>
                          </div>
                          
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                              <FiPhone className="w-4 h-4 flex-shrink-0" />
                              <span className="truncate">{customer.phone}</span>
                            </div>
                            <div className="flex justify-between text-xs">
                              <span className="text-gray-500">{customer.totalStays} stays</span>
                              <span className="font-semibold text-amber-600">${customer.totalSpent}</span>
                            </div>
                          </div>

                          <div className="flex gap-2 mt-4 pt-3 border-t dark:border-gray-700">
                            <Button size="sm" variant="secondary" onClick={() => viewDetails(customer._id)} className="flex-1">
                              <FiEye className="w-4 h-4 mr-1" /> View
                            </Button>
                            <Button size="sm" variant="secondary" onClick={() => openModal(customer)}>
                              <FiEdit2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}

                {/* List View */}
                {viewMode === 'list' && (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                          <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                          <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden sm:table-cell">Contact</th>
                          <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden lg:table-cell">ID</th>
                          <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stays</th>
                          <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {customers.map((customer) => (
                          <tr key={customer._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                            <td className="px-3 sm:px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                  {customer.firstName[0]}{customer.lastName[0]}
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <p className="font-semibold text-sm">{customer.firstName} {customer.lastName}</p>
                                    {customer.vipStatus && <Badge variant="purple"><FiStar className="w-3 h-3" /></Badge>}
                                  </div>
                                  <p className="text-xs text-gray-500 sm:hidden">{customer.phone}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-3 sm:px-4 py-3 hidden sm:table-cell">
                              <p className="text-sm">{customer.email}</p>
                              <p className="text-xs text-gray-500">{customer.phone}</p>
                            </td>
                            <td className="px-3 sm:px-4 py-3 hidden lg:table-cell">
                              <p className="text-sm capitalize">{customer.idType?.replace('_', ' ')}</p>
                              <p className="text-xs text-gray-500">{customer.idNumber}</p>
                            </td>
                            <td className="px-3 sm:px-4 py-3">
                              <p className="font-semibold">{customer.totalStays}</p>
                              <p className="text-xs text-amber-600">${customer.totalSpent}</p>
                            </td>
                            <td className="px-3 sm:px-4 py-3">
                              <div className="flex gap-1">
                                <button onClick={() => viewDetails(customer._id)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-600 rounded"><FiEye className="w-4 h-4" /></button>
                                <button onClick={() => openModal(customer)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-600 rounded"><FiEdit2 className="w-4 h-4 text-blue-600" /></button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {customers.length === 0 && (
                  <div className="text-center py-12">
                    <FiUser className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No customers found</p>
                  </div>
                )}
              </>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingCustomer ? 'Edit Customer' : 'Add Customer'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="First Name" {...register('firstName', { required: 'Required' })} error={errors.firstName?.message} />
            <Input label="Last Name" {...register('lastName', { required: 'Required' })} error={errors.lastName?.message} />
            <Input label="Email" type="email" {...register('email', { required: 'Required' })} error={errors.email?.message} />
            <Input label="Phone" {...register('phone', { required: 'Required' })} error={errors.phone?.message} />
            <Select label="ID Type" options={idTypes} {...register('idType', { required: 'Required' })} error={errors.idType?.message} />
            <Input label="ID Number" {...register('idNumber', { required: 'Required' })} error={errors.idNumber?.message} />
          </div>
          <Input label="Special Requests" {...register('specialRequests')} placeholder="Any preferences or notes..." />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">ID Proof Document</label>
            <input type="file" accept="image/*,.pdf" {...register('idProof')} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100" />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="vipStatus" {...register('vipStatus')} className="rounded text-amber-600 focus:ring-amber-500" />
            <label htmlFor="vipStatus" className="text-sm flex items-center gap-1">
              <FiStar className="w-4 h-4 text-amber-500" /> VIP Customer
            </label>
          </div>
          <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)} className="w-full sm:w-auto">Cancel</Button>
            <Button type="submit" className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700">{editingCustomer ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal isOpen={!!detailModal} onClose={() => setDetailModal(null)} title="Customer Details" size="lg">
        {detailModal && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg">
                {detailModal.customer.firstName[0]}{detailModal.customer.lastName[0]}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold">{detailModal.customer.firstName} {detailModal.customer.lastName}</h3>
                  {detailModal.customer.vipStatus && <Badge variant="purple"><FiStar className="w-3 h-3 mr-1" />VIP</Badge>}
                </div>
                <p className="text-gray-500">{detailModal.customer.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div><p className="text-sm text-gray-500">Phone</p><p className="font-semibold">{detailModal.customer.phone}</p></div>
              <div><p className="text-sm text-gray-500">ID</p><p className="capitalize">{detailModal.customer.idType?.replace('_', ' ')}: {detailModal.customer.idNumber}</p></div>
              <div><p className="text-sm text-gray-500">Total Stays</p><p className="font-semibold text-lg">{detailModal.customer.totalStays}</p></div>
              <div><p className="text-sm text-gray-500">Total Spent</p><p className="font-semibold text-lg text-amber-600">${detailModal.customer.totalSpent}</p></div>
            </div>

            <div>
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <FiCalendar className="w-4 h-4" /> Stay History
              </h4>
              {detailModal.stayHistory.length > 0 ? (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {detailModal.stayHistory.map((booking) => (
                    <div key={booking._id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <div>
                        <p className="font-medium">Room {booking.room?.roomNumber}</p>
                        <p className="text-sm text-gray-500">{new Date(booking.checkIn).toLocaleDateString()} - {new Date(booking.checkOut).toLocaleDateString()}</p>
                      </div>
                      <Badge variant={booking.status === 'checked_out' ? 'success' : 'info'}>{booking.status.replace('_', ' ')}</Badge>
                    </div>
                  ))}
                </div>
              ) : <p className="text-gray-500 text-center py-4">No stay history yet</p>}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
