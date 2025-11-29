'use client';
import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiEye, FiUser, FiPhone, FiMail, FiBriefcase } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { staffAPI } from '@/lib/api';
import Header from '@/components/layout/Header';
import { Button, Input, Select, Card, CardBody, Badge, Modal, Loading } from '@/components/ui';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '@/lib/store';

const positions = [
  { value: 'manager', label: 'Manager' },
  { value: 'receptionist', label: 'Receptionist' },
  { value: 'housekeeping', label: 'Housekeeping' },
  { value: 'security', label: 'Security' },
  { value: 'maintenance', label: 'Maintenance' },
];

const positionColors = {
  manager: 'from-purple-500 to-purple-600',
  receptionist: 'from-blue-500 to-blue-600',
  housekeeping: 'from-green-500 to-green-600',
  security: 'from-red-500 to-red-600',
  maintenance: 'from-orange-500 to-orange-600',
};

const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export default function StaffPage() {
  const { user } = useAuthStore();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailModal, setDetailModal] = useState(null);
  const [editingStaff, setEditingStaff] = useState(null);
  const [filters, setFilters] = useState({ position: '' });
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const isAdmin = user?.role === 'admin';

  const fetchStaff = async () => {
    try {
      const res = await staffAPI.getAll(filters);
      setStaff(res.data.data);
    } catch (error) {
      toast.error('Failed to fetch staff');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStaff(); }, [filters]);

  const openModal = (staffMember = null) => {
    setEditingStaff(staffMember);
    reset(staffMember || { firstName: '', lastName: '', email: '', phone: '', position: 'receptionist', salary: '', department: '' });
    setModalOpen(true);
  };

  const viewDetails = async (id) => {
    try {
      const res = await staffAPI.getOne(id);
      setDetailModal(res.data.data);
    } catch (error) {
      toast.error('Failed to fetch staff details');
    }
  };

  const onSubmit = async (data) => {
    try {
      const payload = { ...data };
      if (data.createUser) payload.password = data.password;
      
      if (editingStaff) {
        await staffAPI.update(editingStaff._id, payload);
        toast.success('Staff updated');
      } else {
        await staffAPI.create(payload);
        toast.success('Staff created');
      }
      setModalOpen(false);
      fetchStaff();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Deactivate this staff member?')) return;
    try {
      await staffAPI.delete(id);
      toast.success('Staff deactivated');
      fetchStaff();
    } catch (error) {
      toast.error('Failed to deactivate staff');
    }
  };

  return (
    <div className="flex-1 min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header title="Staff Management" />
      <div className="p-3 sm:p-4 lg:p-6">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4 mb-4 sm:mb-6">
          <Card className="p-3 sm:p-4 bg-gradient-to-br from-amber-500 to-amber-600 text-white border-0">
            <p className="text-xl sm:text-2xl font-bold">{staff.length}</p>
            <p className="text-amber-100 text-xs sm:text-sm">Total Staff</p>
          </Card>
          {positions.slice(0, 4).map(pos => (
            <Card key={pos.value} className={`p-3 sm:p-4 bg-gradient-to-br ${positionColors[pos.value]} text-white border-0 hidden sm:block`}>
              <p className="text-xl sm:text-2xl font-bold">{staff.filter(s => s.position === pos.value).length}</p>
              <p className="text-white/80 text-xs sm:text-sm">{pos.label}</p>
            </Card>
          ))}
        </div>

        <Card>
          <CardBody className="p-3 sm:p-4 lg:p-6">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-4 sm:mb-6 justify-between">
              <Select 
                options={[{ value: '', label: 'All Positions' }, ...positions]} 
                value={filters.position} 
                onChange={(e) => setFilters({ ...filters, position: e.target.value })} 
                className="w-full sm:w-48" 
              />
              <Button onClick={() => openModal()} className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700">
                <FiPlus className="mr-2" /> Add Staff
              </Button>
            </div>

            {loading ? <Loading /> : (
              <>
                {/* Grid View for all screens */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {staff.map((s) => (
                    <Card key={s._id} className="overflow-hidden hover:shadow-xl transition-shadow">
                      <div className={`h-2 bg-gradient-to-r ${positionColors[s.position] || 'from-gray-500 to-gray-600'}`} />
                      <div className="p-4">
                        <div className="flex items-start gap-3 mb-3">
                          <div className={`w-12 h-12 bg-gradient-to-br ${positionColors[s.position] || 'from-gray-400 to-gray-600'} rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
                            {s.firstName[0]}{s.lastName[0]}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                              {s.firstName} {s.lastName}
                            </h3>
                            <p className="text-xs text-gray-500 capitalize">{s.position}</p>
                          </div>
                          <Badge variant={s.isActive ? 'success' : 'danger'} className="text-xs">
                            {s.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                            <FiMail className="w-4 h-4 flex-shrink-0" />
                            <span className="truncate">{s.email}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                            <FiPhone className="w-4 h-4 flex-shrink-0" />
                            <span>{s.phone}</span>
                          </div>
                          <div className="flex justify-between items-center pt-2">
                            <span className="text-xs text-gray-500">Salary</span>
                            <span className="font-bold text-amber-600">${s.salary?.toLocaleString()}</span>
                          </div>
                        </div>

                        <div className="flex gap-2 mt-4 pt-3 border-t dark:border-gray-700">
                          <Button size="sm" variant="secondary" onClick={() => viewDetails(s._id)} className="flex-1">
                            <FiEye className="w-4 h-4 mr-1" /> View
                          </Button>
                          <Button size="sm" variant="secondary" onClick={() => openModal(s)}>
                            <FiEdit2 className="w-4 h-4" />
                          </Button>
                          {isAdmin && (
                            <Button size="sm" variant="danger" onClick={() => handleDelete(s._id)}>
                              <FiTrash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>

                {staff.length === 0 && (
                  <div className="text-center py-12">
                    <FiBriefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No staff found</p>
                  </div>
                )}
              </>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingStaff ? 'Edit Staff' : 'Add Staff'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="First Name" {...register('firstName', { required: 'Required' })} error={errors.firstName?.message} />
            <Input label="Last Name" {...register('lastName', { required: 'Required' })} error={errors.lastName?.message} />
            <Input label="Email" type="email" {...register('email', { required: 'Required' })} error={errors.email?.message} />
            <Input label="Phone" {...register('phone', { required: 'Required' })} error={errors.phone?.message} />
            <Select label="Position" options={positions} {...register('position', { required: 'Required' })} error={errors.position?.message} />
            <Input label="Salary (ETB)" type="number" {...register('salary', { required: 'Required' })} error={errors.salary?.message} />
          </div>
          <Input label="Department" {...register('department')} placeholder="e.g., Front Office, Housekeeping" />
          
          {!editingStaff && (
            <div className="border-t dark:border-gray-700 pt-4 mt-4">
              <div className="flex items-center gap-2 mb-4">
                <input type="checkbox" id="createUser" {...register('createUser')} className="rounded text-amber-600 focus:ring-amber-500" />
                <label htmlFor="createUser" className="text-sm">Create login account for this staff</label>
              </div>
              <Input label="Password (if creating account)" type="password" {...register('password')} placeholder="Min 6 characters" />
            </div>
          )}
          
          <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)} className="w-full sm:w-auto">Cancel</Button>
            <Button type="submit" className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700">{editingStaff ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal isOpen={!!detailModal} onClose={() => setDetailModal(null)} title="Staff Details" size="lg">
        {detailModal && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 bg-gradient-to-br ${positionColors[detailModal.position] || 'from-gray-400 to-gray-600'} rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg`}>
                {detailModal.firstName[0]}{detailModal.lastName[0]}
              </div>
              <div>
                <h3 className="text-xl font-bold">{detailModal.firstName} {detailModal.lastName}</h3>
                <p className="text-gray-500 capitalize">{detailModal.position}</p>
                <Badge variant={detailModal.isActive ? 'success' : 'danger'} className="mt-1">
                  {detailModal.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div><p className="text-sm text-gray-500">Email</p><p className="font-semibold">{detailModal.email}</p></div>
              <div><p className="text-sm text-gray-500">Phone</p><p className="font-semibold">{detailModal.phone}</p></div>
              <div><p className="text-sm text-gray-500">Salary</p><p className="font-semibold text-amber-600">${detailModal.salary?.toLocaleString()}</p></div>
              <div><p className="text-sm text-gray-500">Hire Date</p><p className="font-semibold">{new Date(detailModal.hireDate).toLocaleDateString()}</p></div>
            </div>

            {detailModal.schedule?.length > 0 && (
              <div>
                <p className="text-sm text-gray-500 mb-3">Weekly Schedule</p>
                <div className="grid grid-cols-7 gap-1 sm:gap-2">
                  {days.map(day => {
                    const schedule = detailModal.schedule.find(s => s.day === day);
                    return (
                      <div key={day} className={`p-2 rounded-lg text-center text-xs ${schedule?.isOff ? 'bg-gray-100 dark:bg-gray-700' : 'bg-green-100 dark:bg-green-900/30'}`}>
                        <p className="font-medium capitalize">{day.slice(0, 3)}</p>
                        {schedule && !schedule.isOff && <p className="text-xs mt-1">{schedule.startTime}</p>}
                        {schedule?.isOff && <p className="text-gray-500">Off</p>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
