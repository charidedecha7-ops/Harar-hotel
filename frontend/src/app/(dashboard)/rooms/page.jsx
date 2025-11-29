'use client';
import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiImage, FiWifi, FiTv, FiWind } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { roomsAPI } from '@/lib/api';
import Header from '@/components/layout/Header';
import { Button, Input, Select, Card, CardBody, Badge, Modal, Loading } from '@/components/ui';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '@/lib/store';

const roomTypes = [
  { value: 'single', label: 'Single' },
  { value: 'double', label: 'Double' },
  { value: 'deluxe', label: 'Deluxe' },
  { value: 'vip', label: 'VIP' },
];

const statusColors = {
  available: 'success',
  occupied: 'danger',
  maintenance: 'warning',
  cleaning: 'info',
};

const roomImages = {
  single: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&q=80',
  double: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=400&q=80',
  deluxe: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&q=80',
  vip: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=400&q=80',
};

export default function RoomsPage() {
  const { user } = useAuthStore();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [filters, setFilters] = useState({ type: '', status: '' });
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const canManage = ['admin', 'manager'].includes(user?.role);

  const fetchRooms = async () => {
    try {
      const res = await roomsAPI.getAll(filters);
      setRooms(res.data.data);
    } catch (error) {
      toast.error('Failed to fetch rooms');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRooms(); }, [filters]);

  const openModal = (room = null) => {
    setEditingRoom(room);
    reset(room || { roomNumber: '', type: 'single', pricePerNight: '', capacity: 2, floor: 1, description: '' });
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();
      Object.keys(data).forEach(key => {
        if (key === 'amenities') formData.append(key, JSON.stringify(data[key]?.split(',').map(a => a.trim()) || []));
        else if (key !== 'images') formData.append(key, data[key]);
      });
      if (data.images?.[0]) Array.from(data.images).forEach(f => formData.append('images', f));

      if (editingRoom) {
        await roomsAPI.update(editingRoom._id, formData);
        toast.success('Room updated');
      } else {
        await roomsAPI.create(formData);
        toast.success('Room created');
      }
      setModalOpen(false);
      fetchRooms();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this room?')) return;
    try {
      await roomsAPI.delete(id);
      toast.success('Room deleted');
      fetchRooms();
    } catch (error) {
      toast.error('Failed to delete room');
    }
  };

  return (
    <div className="flex-1 min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header title="Rooms" />
      <div className="p-3 sm:p-4 lg:p-6">
        {/* Filters */}
        <Card className="mb-4 sm:mb-6">
          <CardBody className="p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-between items-start sm:items-center">
              <div className="flex flex-wrap gap-2 sm:gap-4 w-full sm:w-auto">
                <Select 
                  options={[{ value: '', label: 'All Types' }, ...roomTypes]} 
                  value={filters.type} 
                  onChange={(e) => setFilters({ ...filters, type: e.target.value })} 
                  className="w-full sm:w-36" 
                />
                <Select 
                  options={[{ value: '', label: 'All Status' }, { value: 'available', label: 'Available' }, { value: 'occupied', label: 'Occupied' }, { value: 'maintenance', label: 'Maintenance' }]} 
                  value={filters.status} 
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })} 
                  className="w-full sm:w-36" 
                />
                <div className="hidden sm:flex gap-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                  <button onClick={() => setViewMode('grid')} className={`px-3 py-1.5 rounded-md text-sm ${viewMode === 'grid' ? 'bg-white dark:bg-gray-600 shadow' : ''}`}>Grid</button>
                  <button onClick={() => setViewMode('list')} className={`px-3 py-1.5 rounded-md text-sm ${viewMode === 'list' ? 'bg-white dark:bg-gray-600 shadow' : ''}`}>List</button>
                </div>
              </div>
              {canManage && (
                <Button onClick={() => openModal()} className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700">
                  <FiPlus className="mr-2" /> Add Room
                </Button>
              )}
            </div>
          </CardBody>
        </Card>

        {loading ? <Loading /> : (
          <>
            {/* Grid View */}
            {viewMode === 'grid' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {rooms.map((room) => (
                  <Card key={room._id} className="overflow-hidden hover:shadow-xl transition-shadow group">
                    <div className="relative h-40 sm:h-48 overflow-hidden">
                      <img 
                        src={room.images?.[0] ? `http://localhost:5000${room.images[0]}` : roomImages[room.type]} 
                        alt={`Room ${room.roomNumber}`}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3">
                        <Badge variant={statusColors[room.status]} className="shadow-lg">{room.status}</Badge>
                      </div>
                      <div className="absolute top-3 right-3 bg-white dark:bg-gray-800 px-2 py-1 rounded-lg shadow-lg">
                        <span className="text-amber-600 font-bold text-sm">${room.pricePerNight}</span>
                        <span className="text-xs text-gray-500">/night</span>
                      </div>
                    </div>
                    <CardBody className="p-3 sm:p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-bold text-base sm:text-lg text-gray-900 dark:text-white">Room {room.roomNumber}</h3>
                          <p className="text-xs sm:text-sm text-gray-500 capitalize">{room.type} • Floor {room.floor}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-gray-400 mb-3">
                        <FiWifi className="w-4 h-4" title="WiFi" />
                        <FiTv className="w-4 h-4" title="TV" />
                        <FiWind className="w-4 h-4" title="AC" />
                        <span className="text-xs ml-auto">{room.capacity} guests</span>
                      </div>
                      {canManage && (
                        <div className="flex gap-2 pt-2 border-t dark:border-gray-700">
                          <Button size="sm" variant="secondary" onClick={() => openModal(room)} className="flex-1">
                            <FiEdit2 className="w-4 h-4 mr-1" /> Edit
                          </Button>
                          {user?.role === 'admin' && (
                            <Button size="sm" variant="danger" onClick={() => handleDelete(room._id)}>
                              <FiTrash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      )}
                    </CardBody>
                  </Card>
                ))}
              </div>
            )}

            {/* List View */}
            {viewMode === 'list' && (
              <Card>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>
                        <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Room</th>
                        <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden sm:table-cell">Type</th>
                        <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                        <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        {canManage && <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {rooms.map((room) => (
                        <tr key={room._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                          <td className="px-3 sm:px-4 py-3">
                            <div className="flex items-center gap-3">
                              <img src={room.images?.[0] ? `http://localhost:5000${room.images[0]}` : roomImages[room.type]} alt="" className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg object-cover" />
                              <div>
                                <p className="font-semibold text-sm sm:text-base">Room {room.roomNumber}</p>
                                <p className="text-xs text-gray-500 sm:hidden capitalize">{room.type}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 sm:px-4 py-3 capitalize hidden sm:table-cell">{room.type}</td>
                          <td className="px-3 sm:px-4 py-3 font-semibold text-amber-600">${room.pricePerNight}</td>
                          <td className="px-3 sm:px-4 py-3"><Badge variant={statusColors[room.status]}>{room.status}</Badge></td>
                          {canManage && (
                            <td className="px-3 sm:px-4 py-3">
                              <div className="flex gap-1">
                                <button onClick={() => openModal(room)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-600 rounded"><FiEdit2 className="w-4 h-4 text-blue-600" /></button>
                                {user?.role === 'admin' && <button onClick={() => handleDelete(room._id)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-600 rounded"><FiTrash2 className="w-4 h-4 text-red-600" /></button>}
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {rooms.length === 0 && (
              <div className="text-center py-12">
                <FiImage className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No rooms found</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingRoom ? 'Edit Room' : 'Add Room'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Room Number" {...register('roomNumber', { required: 'Required' })} error={errors.roomNumber?.message} />
            <Select label="Type" options={roomTypes} {...register('type', { required: 'Required' })} error={errors.type?.message} />
            <Input label="Price per Night ($)" type="number" {...register('pricePerNight', { required: 'Required' })} error={errors.pricePerNight?.message} />
            <Input label="Capacity" type="number" {...register('capacity')} />
            <Input label="Floor" type="number" {...register('floor')} />
            <Select label="Status" options={[{ value: 'available', label: 'Available' }, { value: 'occupied', label: 'Occupied' }, { value: 'maintenance', label: 'Maintenance' }, { value: 'cleaning', label: 'Cleaning' }]} {...register('status')} />
          </div>
          <Input label="Amenities (comma separated)" {...register('amenities')} placeholder="WiFi, TV, AC, Mini Bar" />
          <Input label="Description" {...register('description')} />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Room Images</label>
            <input type="file" multiple accept="image/*" {...register('images')} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100" />
          </div>
          <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)} className="w-full sm:w-auto">Cancel</Button>
            <Button type="submit" className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700">{editingRoom ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
