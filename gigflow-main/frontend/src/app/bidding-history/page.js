// 'use client';

// import { useEffect, useState } from 'react';
// import { useAuth } from '@/context/AuthContext';
// import { useRouter } from 'next/navigation';
// import { getMyBids } from '@/services/bidService';
// import Link from 'next/link';
// import { ArrowTrendingUpIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';

// const ActivityListItem = ({ bid }) => {
//     const { user } = useAuth();
//     const project = bid.project;
//     const isAuctionEnded = new Date(project.endTime) < new Date();
//     const didIWin = isAuctionEnded && project.highestBid.bidder === user?._id;
//     const isHighestBidder = project.highestBid.bidder === user?._id;

//     const getStatusInfo = () => {
//         if (!isAuctionEnded) {
//             if (isHighestBidder) {
//                 return { 
//                     text: 'You are the highest bidder', 
//                     icon: <ArrowTrendingUpIcon className="h-5 w-5 text-green-400" />,
//                     color: 'text-green-400'
//                 };
//             }
//             return { 
//                 text: 'You have been outbid', 
//                 icon: <ArrowTrendingUpIcon className="h-5 w-5 text-yellow-400" />,
//                 color: 'text-yellow-400'
//             };
//         } else {
//              if (didIWin) {
//                 return { 
//                     text: 'You won this auction!', 
//                     icon: <CheckCircleIcon className="h-5 w-5 text-green-400" />,
//                     color: 'text-green-400'
//                 };
//              }
//              return { 
//                 text: 'Auction ended', 
//                 icon: <XCircleIcon className="h-5 w-5 text-red-400" />,
//                 color: 'text-red-400'
//             };
//         }
//     };

//     const statusInfo = getStatusInfo();

//     return (
//         <div className="bg-gray-800 p-4 rounded-lg shadow-md hover:bg-gray-700/50 transition-colors">
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
//                 {/* Project Info */}
//                 <div className="md:col-span-1">
//                      <Link href={`/project/${project._id}`}>
//                         <h3 className="text-lg font-bold text-white hover:text-teal-400 truncate">{project.title}</h3>
//                      </Link>
//                      <p className="text-xs text-gray-400">Auction ended: {new Date(project.endTime).toLocaleDateString()}</p>
//                 </div>
//                 {/* Bidding Stats */}
//                 <div className="md:col-span-1 text-center md:text-left">
//                      <div className="flex items-center space-x-4">
//                         <div>
//                             <p className="text-sm text-gray-400">Your Bid</p>
//                             <p className="font-semibold text-white text-lg">${bid.amount.toFixed(2)}</p>
//                         </div>
//                         <div>
//                             <p className="text-sm text-gray-400">Winning Bid</p>
//                             <p className="font-semibold text-teal-400 text-lg">${project.highestBid.amount.toFixed(2)}</p>
//                         </div>
//                      </div>
//                 </div>
//                  {/* Status */}
//                 <div className="md:col-span-1 flex items-center justify-start md:justify-end space-x-2">
//                     <div className={`${statusInfo.color} font-semibold flex items-center space-x-2`}>
//                         {statusInfo.icon}
//                         <span>{statusInfo.text}</span>
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// };


// export default function YourActivityPage() {
//   const { user, isAuthenticated, loading: authLoading } = useAuth();
//   const router = useRouter();
  
//   const [bids, setBids] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');

//   useEffect(() => {
//     if (!authLoading && !isAuthenticated) {
//       router.push('/login');
//     }
//   }, [isAuthenticated, authLoading, router]);

//   useEffect(() => {
//     if (isAuthenticated) {
//       const fetchBids = async () => {
//         try {
//           setLoading(true);
//           const data = await getMyBids();
//           setBids(data);
//         } catch (err) {
//           setError('Failed to load your bidding activity.');
//         } finally {
//           setLoading(false);
//         }
//       };
//       fetchBids();
//     }
//   }, [isAuthenticated]);

//   if (authLoading || loading) {
//     return <div className="text-center text-white">Loading your activity...</div>;
//   }
  
//   return (
//     <div className="text-white space-y-6">
//       <div>
//         <h1 className="text-3xl font-bold">Your Bidding Activity</h1>
//         <p className="text-gray-400 mt-1">A complete history of all projects you've bid on.</p>
//       </div>

//       <div className="space-y-4">
//         {error && <p className="text-red-400">{error}</p>}
//         {!error && bids.length > 0 ? (
//           bids.map(bid => (
//             <ActivityListItem key={bid._id} bid={bid} />
//           ))
//         ) : (
//           !error && <div className="text-center py-12 bg-gray-800 rounded-lg">
//              <p className="text-gray-400">You haven't placed any bids yet.</p>
//              <Link href="/">
//                 <span className="text-teal-400 font-semibold hover:underline mt-2 inline-block">Find a project to bid on</span>
//              </Link>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }





'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { getMyBids } from '@/services/bidService';
import Link from 'next/link';

// This is the core logic engine for determining the status of each bid
// This is the core logic engine for determining the status of each bid
const getBidStatus = (bid, allUserBidsOnProject, user) => {
    const project = bid.project;
    const isAuctionEnded = project.status === 'sold' || project.status === 'unsold';
    const currentHighestBidAmount = project.highestBid.amount;
    // VVV THIS IS THE FIXED LINE VVV
    // We first check that project.highestBid.bidder is not null,
    // and only then do we try to access its ._id property.
    const isMyBidTheHighest = 
        project.highestBid.bidder && // <-- This is the guard clause
        bid.amount === currentHighestBidAmount && 
        project.highestBid.bidder._id === user._id;

        
    // --- FINAL STATES (AUCTION IS OVER) ---
    if (isAuctionEnded) {
        // If your bid was the highest when the auction ended, you won.
        if (isMyBidTheHighest) {
            return { text: 'Won', color: 'text-green-400' };
        }
        // CHANGE: Added the winning bid amount to the text
        return { 
            text: `Outbid by ${project.highestBid.bidder?.username || 'another user'} with $${currentHighestBidAmount.toFixed(2)}`, 
            color: 'text-red-400' 
        };
    }

    // --- ACTIVE STATES (AUCTION IS ONGOING) ---
    // If your bid is currently the highest
    if (isMyBidTheHighest) {
        return { text: 'Currently Winning', color: 'text-teal-400' };
    }

    // If your bid is lower than the current highest
    if (bid.amount < currentHighestBidAmount) {
        // Check if you replaced this bid with a higher one yourself
        const myHigherBid = allUserBidsOnProject.find(
            b => b.amount > bid.amount && new Date(b.createdAt) > new Date(bid.createdAt)
        );
        if (myHigherBid) {
            return { 
                text: `Replaced by your $${myHigherBid.amount.toFixed(2)} bid`, 
                color: 'text-gray-400' 
            };
        }
        // CHANGE: Added the winning bid amount to the text
        return { 
            text: `Outbid by ${project.highestBid.bidder?.username || 'another user'} with $${currentHighestBidAmount.toFixed(2)}`, 
            color: 'text-yellow-400' 
        };
    }
    
    // Fallback for any other state
    return { text: 'Processing', color: 'text-gray-500' };
};

export default function BiddingHistoryPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [allBids, setAllBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    if (isAuthenticated) {
      const fetchBids = async () => {
        try {
          setLoading(true);
          const data = await getMyBids();
          setAllBids(data);
        } catch (err) {
          setError('Failed to load your bidding history.');
        } finally {
          setLoading(false);
        }
      };
      fetchBids();
    }
  }, [isAuthenticated]);

  if (authLoading || loading) {
    return <div className="text-center text-white">Loading Bidding History...</div>;
  }
  
  return (
    <div className="text-white space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Bidding History</h1>
        <p className="text-gray-400 mt-1">A detailed timeline of every bid you've placed.</p>
      </div>

      <div className="space-y-2">
        {error && <p className="text-red-400 text-center">{error}</p>}
        {!error && allBids.length > 0 ? (
          allBids.map(bid => {
            // We need to pass all of the user's bids for this specific project to the helper function
            const allUserBidsOnThisProject = allBids.filter(b => b.project._id === bid.project._id);
            const status = getBidStatus(bid, allUserBidsOnThisProject, user);
            
            return (
              <div key={bid._id} className="bg-gray-800 p-3 rounded-md flex items-center justify-between gap-4">
                <div className="flex-grow">
                    <p className="font-semibold">
                        You bid <span className="text-white">${bid.amount.toFixed(2)}</span>
                    </p>
                    <p className="text-sm text-gray-400">
                        on <Link href={`/project/${bid.project._id}`}><span className="text-teal-400 hover:underline">{bid.project.title}</span></Link>
                    </p>
                    <p className="text-xs text-gray-500">{new Date(bid.createdAt).toLocaleString()}</p>
                </div>
                <div className={`font-semibold text-sm text-right flex-shrink-0 ${status.color}`}>
                    {status.text}
                </div>
              </div>
            );
          })
        ) : (
          !error && 
          <div className="text-center py-12 bg-gray-800 rounded-lg">
             <p className="text-gray-400">You haven't placed any bids yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}