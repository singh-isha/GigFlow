'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { createProject } from '@/services/projectService';

export default function PostProjectPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startingAmount, setStartingAmount] = useState('');
  const [endTime, setEndTime] = useState('');
  const [projectFile, setProjectFile] = useState(null);
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setProjectFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!title || !description || !startingAmount || !endTime) {
        setError('Please fill out all required fields.');
        setLoading(false);
        return;
    }

    // FormData is required for file uploads
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('startingAmount', startingAmount);
    formData.append('endTime', endTime);
    if (projectFile) {
        formData.append('projectFile', projectFile);
    }
    
    try {
        const newProject = await createProject(formData);
        // On success, redirect to the new project's detail page
        router.push(`/project/${newProject._id}`);
    } catch(err) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
  };

  if (authLoading) {
    return <div className="text-center text-white">Authenticating...</div>;
  }
  
  return (
    <div className="max-w-2xl mx-auto text-white">
      <h1 className="text-3xl font-bold mb-6">Post a New Project</h1>
      <div className="bg-gray-800 p-8 rounded-lg shadow-lg">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-300">Project Title</label>
            <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} required
              className="mt-1 w-full px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"/>
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-300">Description</label>
            <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} required rows="5"
              className="mt-1 w-full px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"/>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div>
               <label htmlFor="startingAmount" className="block text-sm font-medium text-gray-300">Starting Bid ($)</label>
               <input type="number" id="startingAmount" value={startingAmount} onChange={(e) => setStartingAmount(e.target.value)} required min="0" step="0.01"
                 className="mt-1 w-full px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"/>
             </div>
             <div>
               <label htmlFor="endTime" className="block text-sm font-medium text-gray-300">Bidding End Time</label>
               <input type="datetime-local" id="endTime" value={endTime} onChange={(e) => setEndTime(e.target.value)} required
                 className="mt-1 w-full px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"/>
             </div>
          </div>
          <div>
              <label htmlFor="projectFile" className="block text-sm font-medium text-gray-300">Project File (Optional)</label>
              <p className="text-xs text-gray-400 mb-2">This file will only be accessible to the winner.</p>
              <input type="file" id="projectFile" onChange={handleFileChange}
                className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-teal-500 file:text-white hover:file:bg-teal-600"/>
          </div>
          
          {error && <p className="text-sm text-red-400 text-center">{error}</p>}

          <div>
             <button type="submit" disabled={loading}
              className="w-full px-4 py-3 font-semibold text-white bg-teal-500 rounded-md hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 focus:ring-offset-gray-800 disabled:opacity-50"
             >
                {loading ? 'Submitting Project...' : 'Post Project'}
             </button>
          </div>
        </form>
      </div>
    </div>
  );
}