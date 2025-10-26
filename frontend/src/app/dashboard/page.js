'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';
import Link from 'next/link';
import { DocumentTextIcon, ShoppingCartIcon, TagIcon, UserCircleIcon } from '@heroicons/react/24/outline';

export default function DashboardPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // This effect handles redirection based on authentication status.
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    // This effect fetches the detailed profile data once authenticated.
    const fetchProfile = async () => {
      if (isAuthenticated) {
        try {
          const response = await api.get('/users/profile');
          setProfile(response.data);
        } catch (err) {
          console.error('Failed to fetch profile:', err);
          setError('Could not load your profile data.');
        } finally {
          setLoading(false);
        }
      }
    };

    fetchProfile();
  }, [isAuthenticated]); // Rerun when isAuthenticated changes

  // Display a loading state while checking auth or fetching data.
  if (authLoading || loading) {
    return (
      <div className="text-center text-white">
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  // If not authenticated (should be caught by the redirect, but as a fallback)
  if (!isAuthenticated || !profile) {
    return null; // Or another loading/error message
  }

  // Stat Card Component
  const StatCard = ({ title, value, icon, href }) => (
    <Link href={href}>
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg hover:bg-gray-700 transition-colors cursor-pointer">
        <div className="flex items-center">
          <div className="p-3 bg-gray-700 rounded-full">
            {icon}
          </div>
          <div className="ml-4">
            <p className="text-gray-400 text-sm">{title}</p>
            <p className="text-2xl font-bold text-white">{value}</p>
          </div>
        </div>
      </div>
    </Link>
  );

  return (
    <div className="text-white space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Welcome, {profile.name || profile.username}!</h1>
        <p className="text-gray-400 mt-1">Here's a summary of your activity.</p>
      </div>

      {error && <p className="text-red-400">{error}</p>}
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard 
          title="Projects Sold" 
          value={profile.projectsPostedCount} 
          icon={<DocumentTextIcon className="h-6 w-6 text-teal-400"/>}
          href="/projects?tab=Sold"
        />
        <StatCard 
          title="Projects Purchased" 
          value={profile.projectsPurchasedCount} 
          icon={<ShoppingCartIcon className="h-6 w-6 text-green-400"/>}
          href="/projects?tab=Won"
        />
        <StatCard 
          title="Active Bids" 
          value={profile.activeBiddingProjectsCount} 
          icon={<TagIcon className="h-6 w-6 text-blue-400"/>}
          href="/activity"
        />
      </div>

      {/* User Details Section */}
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
        <div className="flex items-center mb-4">
           <UserCircleIcon className="h-8 w-8 text-gray-400 mr-3"/>
           <h2 className="text-xl font-semibold">Your Profile Details</h2>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-400">Full Name:</span>
            <span>{profile.name || 'Not set'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Username:</span>
            <span>{profile.username}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Email:</span>
            <span>{profile.email}</span>
          </div>
           <div className="pt-4">
             <Link href="/dashboard/settings" className="text-teal-400 hover:underline">
               Edit Profile
             </Link>
           </div>
        </div>
      </div>
    </div>
  );
}