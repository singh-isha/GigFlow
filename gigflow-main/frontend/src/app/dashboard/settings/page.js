'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { updateUserProfile } from '@/services/userService';

export default function SettingsPage() {
  const { user, isAuthenticated, loading: authLoading, updateUserInContext } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  // Pre-fill form with user data from context when the page loads
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setUsername(user.username || '');
      setEmail(user.email || '');
    }
  }, [user]);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const profileData = { name, username, email };

    try {
        const updatedUser = await updateUserProfile(profileData);
        // Update the global context with the new user details
        updateUserInContext(updatedUser);
        setSuccess('Profile updated successfully!');
    } catch(err) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
  };

  if (authLoading || !user) {
    return <div className="text-center text-white">Loading settings...</div>;
  }
  
  return (
    <div className="max-w-xl mx-auto text-white">
      <h1 className="text-3xl font-bold mb-6">Profile Settings</h1>
      <div className="bg-gray-800 p-8 rounded-lg shadow-lg">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-300">Full Name</label>
            <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              placeholder="Your full name"
            />
          </div>
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-300">Username</label>
            <input type="text" id="username" value={username} onChange={(e) => setUsername(e.target.value)} required
              className="mt-1 w-full px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"/>
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-300">Email Address</label>
            <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              className="mt-1 w-full px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"/>
          </div>
          
          {error && <p className="text-sm text-red-400 text-center">{error}</p>}
          {success && <p className="text-sm text-green-400 text-center">{success}</p>}

          <div>
             <button type="submit" disabled={loading}
              className="w-full px-4 py-3 font-semibold text-white bg-teal-500 rounded-md hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 focus:ring-offset-gray-800 disabled:opacity-50"
             >
                {loading ? 'Saving Changes...' : 'Save Changes'}
             </button>
          </div>
        </form>
      </div>
    </div>
  );
}