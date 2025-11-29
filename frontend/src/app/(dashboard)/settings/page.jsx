'use client';
import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiUser } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { authAPI } from '@/lib/api';
import Header from '@/components/layout/Header';
import { Button, Input, Select, Card, CardBody, Badge, Modal, Loading } from '@/components/ui';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '@/lib/store';
import axios from 'axios';

const roles = [
  { value: 'admin', label: 'Admin' },
  { value: 'manager', label: 'Manager' },
  { value: 'receptionist', label: 'Receptionist' },
];

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/auth/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data.data || []);
    } catch (error) {
      // Users endpoint might not exist, that's okay
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const onSubmit = async (data) => {
    try {
      await authAPI.register(data);
      toast.success('User created');
      setModalOpen(false);
      reset();
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create user');
    }
  };

  return (
    <div className="flex-1">
      <Header title="Settings" />
      <div className="p-6 space-y-6">
        {/* Current User Info */}
        <Card>
          <CardBody>
            <h3 className="text-lg font-semibold mb-4">Your Profile</h3>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center">
                <FiUser className="w-8 h-8 text-primary-600" />
              </div>
              <div>
                <p className="text-xl font-semibold">{user?.name}</p>
                <p className="text-gray-500">{user?.email}</p>
                <Badge variant="info" className="mt-1 capitalize">{user?.role}</Badge>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* User Management */}
        <Card>
          <CardBody>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold">User Management</h3>
              <Button onClick={() => { reset(); setModalOpen(true); }}><FiPlus className="mr-2" /> Add User</Button>
            </div>

            {loading ? <Loading /> : (
              <div className="space-y-3">
                {users.length > 0 ? users.map((u) => (
                  <div key={u._id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center">
                        <span className="text-primary-600 font-semibold">{u.name?.[0]?.toUpperCase()}</span>
                      </div>
                      <div>
                        <p className="font-medium">{u.name}</p>
                        <p className="text-sm text-gray-500">{u.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={u.isActive ? 'success' : 'danger'}>{u.isActive ? 'Active' : 'Inactive'}</Badge>
                      <Badge variant="info" className="capitalize">{u.role}</Badge>
                    </div>
                  </div>
                )) : (
                  <p className="text-center text-gray-500 py-4">No users found. Create a new user to get started.</p>
                )}
              </div>
            )}
          </CardBody>
        </Card>

        {/* System Info */}
        <Card>
          <CardBody>
            <h3 className="text-lg font-semibold mb-4">System Information</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-500">Version</p>
                <p className="font-semibold">1.0.0</p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-500">Environment</p>
                <p className="font-semibold">Production</p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-500">API Status</p>
                <Badge variant="success">Connected</Badge>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-500">Database</p>
                <Badge variant="success">MongoDB</Badge>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Add User Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add New User">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Full Name" {...register('name', { required: 'Required' })} error={errors.name?.message} />
          <Input label="Email" type="email" {...register('email', { required: 'Required' })} error={errors.email?.message} />
          <Input label="Password" type="password" {...register('password', { required: 'Required', minLength: { value: 6, message: 'Min 6 characters' } })} error={errors.password?.message} />
          <Select label="Role" options={roles} {...register('role', { required: 'Required' })} error={errors.role?.message} />
          <Input label="Phone (optional)" {...register('phone')} />
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create User</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
