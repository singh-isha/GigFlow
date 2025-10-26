'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getProjectById } from '@/services/projectService';
import { placeBid } from '@/services/bidService';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { ClockIcon, UserCircleIcon } from '@heroicons/react/24/solid';

// Bidding Form Component (nested for simplicity, can be moved to its own file)
const BidForm = ({ project, onBidSuccess }) => {
  const { isAuthenticated } = useAuth();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isAuctionEnded = new Date(project.endTime) < new Date();

  if (!isAuthenticated) {
    return (
      <div className="bg-gray-800 p-4 rounded-lg text-center">
        <p className="text-gray-300">
          You must be logged in to place a bid.
        </p>
        <Link href="/login">
          <span className="text-teal-400 font-semibold hover:underline cursor-pointer">Login or Sign Up</span>
        </Link>
      </div>
    );
  }
  
  if (isAuctionEnded) {
    return (
       <div className="bg-gray-800 p-4 rounded-lg text-center">
        <p className="text-red-400 font-semibold">Bidding has ended for this project.</p>
      </div>
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const bidAmount = parseFloat(amount);
      if (isNaN(bidAmount) || bidAmount <= 0) {
        throw new Error('Please enter a valid bid amount.');
      }
      
      const result = await placeBid(project._id, bidAmount);
      onBidSuccess(result); // Notify parent component of the new bid
      setAmount(''); // Clear input on success
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  const minBid = (project.highestBid?.amount || project.startingAmount) + 0.01;

  return (
    <form onSubmit={handleSubmit} className="bg-gray-800 p-6 rounded-lg space-y-4">
      <h3 className="font-bold text-lg text-white">Place Your Bid</h3>
      <div>
        <label htmlFor="bidAmount" className="sr-only">Bid Amount</label>
        <div className="relative">
           <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <span className="text-gray-400 sm:text-sm">$</span>
           </div>
           <input
             type="number"
             name="bidAmount"
             id="bidAmount"
             value={amount}
             onChange={(e) => setAmount(e.target.value)}
             className="w-full pl-7 pr-12 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
             placeholder={minBid.toFixed(2)}
             step="0.01"
             min={minBid}
             required
           />
        </div>
        <p className="text-xs text-gray-400 mt-1">Enter a value greater than the current bid.</p>
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-teal-500 hover:bg-teal-600 text-white font-semibold py-2 rounded-md transition-colors disabled:opacity-50"
      >
        {loading ? 'Placing Bid...' : 'Place Bid'}
      </button>
    </form>
  );
};


// Main Page Component
export default function ProjectDetailPage() {
  const params = useParams(); // Hook to get URL parameters
  const { id: projectId } = params;

  const [project, setProject] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!projectId) return;

    const fetchProjectData = async () => {
      try {
        setLoading(true);
        const data = await getProjectById(projectId);
        setProject(data.project);
        setBids(data.bids);
      } catch (err) {
        setError('Failed to load project details.');
      } finally {
        setLoading(false);
      }
    };

    fetchProjectData();
  }, [projectId]);

  const handleNewBid = (bidResult) => {
    // This function updates the UI in real-time after a successful bid
    const newBid = bidResult.newBid;
    
    // Add new bid to the top of the list
    setBids(prevBids => [newBid, ...prevBids.map(b => ({...b, isHighest: false}))]);
    
    // Update the project's highest bid info
    setProject(prevProject => ({
      ...prevProject,
      highestBid: {
        amount: newBid.amount,
        bidder: { username: 'You' }, // Temporarily show 'You' until next full fetch
        time: newBid.createdAt
      }
    }));
    
    // You might want to also update the user's wallet in the auth context here
    // For now, a page refresh will get the latest server state.
  };

  if (loading) return <div className="text-white text-center">Loading project...</div>;
  if (error) return <div className="text-red-400 text-center">{error}</div>;
  if (!project) return <div className="text-white text-center">Project not found.</div>;

  return (
    <div className="text-white grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left Side: Project Details */}
      <div className="lg:col-span-2 bg-gray-800 p-6 rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold mb-2">{project.title}</h1>
        <div className="text-sm text-gray-400 mb-4">
          Posted by <span className="font-semibold text-teal-400">{project.owner?.username}</span>
        </div>
        <p className="text-gray-300 whitespace-pre-wrap">{project.description}</p>
        
        {/* Bid History */}
        <div className="mt-8">
            <h2 className="text-xl font-semibold mb-4 border-t border-gray-700 pt-4">Bidding History</h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
                {bids.length > 0 ? bids.map(bid => (
                    <div key={bid._id} className={`flex justify-between items-center p-3 rounded-md ${bid.isHighest ? 'bg-teal-500/20 border border-teal-500' : 'bg-gray-700/50'}`}>
                        <div className="flex items-center space-x-2">
                           <UserCircleIcon className="h-5 w-5 text-gray-400"/>
                           <span className="font-semibold">{bid.bidder?.username || '...'}</span>
                        </div>
                        <div className="text-right">
                           <p className="font-bold text-lg">${bid.amount.toFixed(2)}</p>
                           <p className="text-xs text-gray-400">{new Date(bid.createdAt).toLocaleString()}</p>
                        </div>
                    </div>
                )) : <p className="text-gray-400">No bids have been placed yet.</p>}
            </div>
        </div>
      </div>

      {/* Right Side: Bidding Box */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
            <div className="text-center mb-4">
                <p className="text-gray-400">Current Bid</p>
                <p className="text-4xl font-bold text-teal-400">${(project.highestBid?.amount || project.startingAmount).toFixed(2)}</p>
            </div>
             <div className="flex items-center justify-center text-red-400 text-sm font-mono bg-gray-900 p-2 rounded-md">
                <ClockIcon className="h-5 w-5 mr-2" />
                <span>Ends in: {new Date(project.endTime).toLocaleDateString()}</span>
             </div>
        </div>
        <BidForm project={project} onBidSuccess={handleNewBid}/>
      </div>
    </div>
  );
}