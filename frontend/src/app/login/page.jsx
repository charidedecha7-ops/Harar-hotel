'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { authAPI } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { Button, Input, Card, CardBody } from '@/components/ui';
import { FiMail, FiLock, FiUser } from 'react-icons/fi';

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [isSetup, setIsSetup] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = isSetup ? await authAPI.setup(data) : await authAPI.login(data);
      setAuth(res.data.user, res.data.token);
      toast.success(isSetup ? 'Admin account created!' : 'Welcome back!');
      router.push('/dashboard');
    } catch (error) {
      const msg = error.response?.data?.message || 'Something went wrong';
      toast.error(msg);
      if (msg.includes('Admin already exists')) setIsSetup(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left Side - Hero Image with Chari's Photo */}
      <div className="hidden lg:flex lg:w-1/2 relative">
        {/* Background Image - Your Photo */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ 
            backgroundImage: `url('/images/chari-background.jpg')`,
          }}
        />
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-amber-900/80 via-amber-800/70 to-amber-700/80" />
        
        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center items-center text-white p-8 text-center w-full">
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 shadow-2xl">
            <div className="w-24 h-24 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
              <span className="text-4xl">🏨</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Harar Grand Hotel</h1>
            <p className="text-2xl mb-2 font-light">ሐረር ግራንድ ሆቴል</p>
            <p className="text-lg opacity-90 max-w-md mb-8">Experience the beauty of the ancient walled city of Harar, Ethiopia</p>
            
            <div className="flex justify-center gap-8">
              <div className="text-center">
                <p className="text-4xl font-bold">50+</p>
                <p className="text-sm opacity-80">Rooms</p>
              </div>
              <div className="w-px bg-white/30" />
              <div className="text-center">
                <p className="text-4xl font-bold">4.8</p>
                <p className="text-sm opacity-80">Rating</p>
              </div>
              <div className="w-px bg-white/30" />
              <div className="text-center">
                <p className="text-4xl font-bold">10K+</p>
                <p className="text-sm opacity-80">Guests</p>
              </div>
            </div>
          </div>
          
          <p className="mt-8 text-sm opacity-70">📍 Harar, Ethiopia • The City of Peace</p>
        </div>
      </div>

      {/* Mobile Header with Background */}
      <div 
        className="lg:hidden relative h-48 bg-cover bg-center"
        style={{ backgroundImage: `url('/images/chari-background.jpg')` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-amber-900/80 to-amber-700/90" />
        <div className="relative z-10 h-full flex flex-col justify-center items-center text-white text-center p-4">
          <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center mb-3 shadow-lg">
            <span className="text-2xl">🏨</span>
          </div>
          <h1 className="text-2xl font-bold">Harar Grand Hotel</h1>
          <p className="text-sm opacity-90 mt-1">ሐረር ግራንድ ሆቴል</p>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-gray-50 dark:bg-gray-900">
        <Card className="w-full max-w-md shadow-2xl border-0">
          <CardBody className="p-6 sm:p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-amber-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg lg:hidden">
                <span className="text-3xl">🏨</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {isSetup ? 'Create Admin Account' : 'Welcome Back, Chari!'}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                {isSetup ? 'Set up your hotel management system' : 'Sign in to manage Harar Grand Hotel'}
              </p>
            </div>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {isSetup && (
                <div className="relative">
                  <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 mt-3" />
                  <Input 
                    label="Full Name" 
                    placeholder="Your Name" 
                    className="pl-10"
                    {...register('name', { required: 'Name is required' })} 
                    error={errors.name?.message} 
                  />
                </div>
              )}
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 mt-3" />
                <Input 
                  label="Email" 
                  type="email" 
                  placeholder="chari@hotel.com" 
                  className="pl-10"
                  {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' } })} 
                  error={errors.email?.message} 
                />
              </div>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 mt-3" />
                <Input 
                  label="Password" 
                  type="password" 
                  placeholder="••••••••" 
                  className="pl-10"
                  {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })} 
                  error={errors.password?.message} 
                />
              </div>
              
              <Button type="submit" className="w-full bg-gradient-to-r from-amber-500 to-amber-700 hover:from-amber-600 hover:to-amber-800 shadow-lg shadow-amber-500/30" loading={loading}>
                {isSetup ? 'Create Admin Account' : 'Sign In'}
              </Button>
            </form>
            
            <div className="mt-6 text-center">
              <button onClick={() => setIsSetup(!isSetup)} className="text-sm text-amber-600 hover:text-amber-700 hover:underline font-medium">
                {isSetup ? 'Already have an account? Sign in' : 'First time? Setup admin account'}
              </button>
            </div>

            <div className="mt-8 pt-6 border-t dark:border-gray-700">
              <div className="text-center text-sm text-gray-500 space-y-1">
                <p className="font-medium text-gray-700 dark:text-gray-300">Harar Grand Hotel</p>
                <p>📍 Harar, Ethiopia</p>
                <p>☎️ +251 25 666 1234</p>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
