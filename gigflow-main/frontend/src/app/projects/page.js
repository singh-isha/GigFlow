// 'use client';

// import { useEffect, useState } from 'react';
// import { useAuth } from '@/context/AuthContext';
// import { useRouter } from 'next/navigation';
// import { getMyPostedProjects } from '@/services/projectService';
// import Link from 'next/link';
// import { ClockIcon, TagIcon, TrophyIcon } from '@heroicons/react/24/solid';


'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
// The useRouter hook is already imported, add useSearchParams right next to it
import { useRouter, useSearchParams } from 'next/navigation'; 
import { getMyPostedProjects, getMyWonProjects } from '@/services/projectService';
import Link from 'next/link';
import { ClockIcon, TagIcon, TrophyIcon } from '@heroicons/react/24/solid';

const TABS = ['Active', 'Sold', 'Unsold', 'Archived'];

const ProjectListItem = ({ project, type = 'posted' }) => {
    const getStatusChip = (status) => {
        switch (status) {
            case 'active':
                return 'bg-blue-500/20 text-blue-300';
            case 'sold':
                return 'bg-green-500/20 text-green-300';
            case 'unsold':
                return 'bg-yellow-500/20 text-yellow-300';
            case 'archived':
                return 'bg-gray-500/20 text-gray-300';
            default:
                return 'bg-gray-700 text-gray-200';
        }
    };


    // If the item is a "won" project, we render it differently
    if (type === 'won') {
        return (
            <div className="bg-gray-800 p-4 rounded-lg shadow-md hover:bg-gray-700/50 transition-colors">
                <div className="flex justify-between items-start">
                    <div>
                        <Link href={`/project/${project._id}`}>
                            <h3 className="text-lg font-bold text-white hover:text-teal-400">{project.title}</h3>
                        </Link>
                         <div className="mt-1 flex items-center text-sm text-green-400">
                            <TrophyIcon className="h-4 w-4 mr-2" />
                            <span>You Won This Project</span>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-gray-400">Your Winning Bid</p>
                        <p className="font-bold text-xl text-green-400">${project.highestBid.amount.toFixed(2)}</p>
                    </div>
                </div>
                 <div className="mt-4 border-t border-gray-700 pt-3 text-sm text-gray-400">
                    Purchased from: <span className="text-white ml-1">{project.owner.username}</span>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-gray-800 p-4 rounded-lg shadow-md hover:bg-gray-700/50 transition-colors">
            <div className="flex justify-between items-start">
                <div>
                    <Link href={`/project/${project._id}`}>
                      <h3 className="text-lg font-bold text-white hover:text-teal-400">{project.title}</h3>
                    </Link>
                    <p className={`mt-1 text-xs font-semibold px-2 py-1 rounded-full inline-block ${getStatusChip(project.status)}`}>
                        {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                    </p>
                </div>
                <div className="text-right">
                    <p className="text-sm text-gray-400">Highest Bid</p>
                    <p className="font-bold text-xl text-teal-400">${project.highestBid?.amount.toFixed(2)}</p>
                </div>
            </div>
            <div className="mt-4 border-t border-gray-700 pt-3 text-sm text-gray-400 space-y-2">
                <div className="flex items-center">
                    <ClockIcon className="h-4 w-4 mr-2" />
                    Ends on: {new Date(project.endTime).toLocaleDateString()}
                </div>
                <div className="flex items-center">
                    <TagIcon className="h-4 w-4 mr-2" />
                    Highest Bidder: <span className="text-white ml-1">{project.highestBid?.bidder?.username || 'N/A'}</span>
                </div>
                {project.status === 'sold' && (
                    <div className="flex items-center text-green-400">
                        <TrophyIcon className="h-4 w-4 mr-2" />
                        Winner: <span className="text-white ml-1">{project.winner?.username || 'N/A'}</span>
                    </div>
                )}
            </div>
        </div>
    );
};


export default function YourProjectsPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams(); // Hook to read URL parameters
  
  // Add state for both lists
  const [postedProjects, setPostedProjects] = useState([]);
  const [wonProjects, setWonProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Add "Won" to our list of tabs
  const TABS = ['Active', 'Sold', 'Unsold', 'Archived', 'Won'];
  
  // Read the 'tab' from the URL, or default to 'Active'
  const initialTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(initialTab && TABS.includes(initialTab) ? initialTab : TABS[0]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    if (isAuthenticated) {
      const fetchAllProjects = async () => {
        try {
          setLoading(true);
          // Use Promise.all to fetch both datasets concurrently for better performance
          const [postedData, wonData] = await Promise.all([
            getMyPostedProjects(),
            getMyWonProjects()
          ]);
          setPostedProjects(postedData);
          setWonProjects(wonData);
        } catch (err) {
          setError('Failed to load your projects.');
        } finally {
          setLoading(false);
        }
      };
      fetchAllProjects();
    }
  }, [isAuthenticated]);

  const filteredPostedProjects = postedProjects.filter(p => p.status === activeTab.toLowerCase());

  if (authLoading || loading) {
    return <div className="text-center text-white">Loading your projects...</div>;
  }
  
//   return (
//     <div className="text-white space-y-6">
//       <div>
//         <h1 className="text-3xl font-bold">Your Posted Projects</h1>
//         <p className="text-gray-400 mt-1">Manage and track the status of projects you've created.</p>
//       </div>

//       {/* Tabs */}
//       <div className="border-b border-gray-700">
//         <nav className="-mb-px flex space-x-6" aria-label="Tabs">
          // {TABS.map((tab) => (
          //   <button
          //     key={tab}
          //     onClick={() => setActiveTab(tab)}
          //     className={`${
          //       activeTab === tab
          //         ? 'border-teal-400 text-teal-300'
          //         : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
          //     } whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}
          //   >
          //     {tab}
          //   </button>
          // ))}
//         </nav>
//       </div>

//       {/* Projects List */}
//       <div className="space-y-4">
//         {error && <p className="text-red-400">{error}</p>}
//         {!error && filteredProjects.length > 0 ? (
//           filteredProjects.map(project => (
//             <ProjectListItem key={project._id} project={project} />
//           ))
//         ) : (
//           !error && <div className="text-center py-12 bg-gray-800 rounded-lg">
//              <p className="text-gray-400">You have no projects in the "{activeTab}" category.</p>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }


 return (
    <div className="text-white space-y-6">
      <h1 className="text-3xl font-bold">Your Projects</h1>
      <p className="text-gray-400 mt-1">Manage projects you've created and won.</p>

      {/* Tabs navigation is now driven by the TABS constant */}
      <div className="border-b border-gray-700">
        <nav className="-mb-px flex space-x-6" aria-label="Tabs">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`${
                activeTab === tab
                  ? 'border-teal-400 text-teal-300'
                  : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
              } whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* The main content area now decides which list to show based on the active tab */}
      <div className="space-y-4">
        {error && <p className="text-red-400">{error}</p>}
        
        {activeTab === 'Won' ? (
          wonProjects.length > 0 ? (
            wonProjects.map(project => <ProjectListItem key={project._id} project={project} type="won" />)
          ) : ( <div className="text-center ...">You haven't won any projects yet.</div> )
        ) : (
          filteredPostedProjects.length > 0 ? (
            filteredPostedProjects.map(project => <ProjectListItem key={project._id} project={project} />)
          ) : ( <div className="text-center ...">You have no projects in the "{activeTab}" category.</div> )
        )}
      </div>
    </div>
  );
}