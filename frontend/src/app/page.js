'use client';

    import { useState, useEffect } from 'react';
    import { getActiveProjects } from '@/services/projectService';
    import ProjectCard from '@/components/ProjectCard';

    export default function HomePage() {
      const [projects, setProjects] = useState([]);
      const [loading, setLoading] = useState(true);
      const [error, setError] = useState('');

      useEffect(() => {
        const fetchProjects = async () => {
          try {
            setLoading(true);
            const data = await getActiveProjects();
            setProjects(data);
          } catch (err) {
            setError('Failed to load projects. Please try again later.');
            console.error(err);
          } finally {
            setLoading(false);
          }
        };

        fetchProjects();
      }, []); // Empty dependency array means this runs once on component mount

      return (
        <div className="text-white">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold">Active Projects</h1>
            <p className="text-gray-400 mt-2">Place your bid on a project that excites you!</p>
          </div>

          {loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {/* Skeleton Loader */}
              {[...Array(6)].map((_, i) => (
                 <div key={i} className="bg-gray-800 rounded-lg shadow-lg p-6 animate-pulse">
                    <div className="h-6 bg-gray-700 rounded w-3/4 mb-4"></div>
                    <div className="h-4 bg-gray-700 rounded w-full mb-2"></div>
                    <div className="h-4 bg-gray-700 rounded w-5/6"></div>
                    <div className="mt-6 border-t border-gray-700 pt-4 space-y-4">
                       <div className="flex justify-between items-center">
                         <div className="h-4 bg-gray-700 rounded w-1/4"></div>
                         <div className="h-6 bg-gray-700 rounded w-1/3"></div>
                       </div>
                       <div className="flex justify-between items-center">
                         <div className="h-4 bg-gray-700 rounded w-1/3"></div>
                         <div className="h-4 bg-gray-700 rounded w-1/2"></div>
                       </div>
                    </div>
                     <div className="mt-6 h-10 bg-teal-500/50 rounded"></div>
                 </div>
              ))}
            </div>
          )}

          {error && <p className="text-center text-red-400">{error}</p>}
          
          {!loading && !error && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {projects.length > 0 ? (
                projects.map((project) => (
                  <ProjectCard key={project._id} project={project} />
                ))
              ) : (
                <div className="col-span-full text-center text-gray-400">
                  <p>No active projects available at the moment. Check back soon!</p>
                </div>
              )}
            </div>
          )}
        </div>
      );
    }