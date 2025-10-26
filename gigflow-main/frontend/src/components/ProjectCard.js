 'use client';

    import { useState, useEffect } from 'react';
    import Link from 'next/link';
    import { UserCircleIcon, ClockIcon } from '@heroicons/react/24/outline';

    // Helper function to calculate time left
    const calculateTimeLeft = (endTime) => {
      const difference = new Date(endTime) - new Date();
      let timeLeft = {};

      if (difference > 0) {
        timeLeft = {
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        };
      }
      return timeLeft;
    };


    export default function ProjectCard({ project }) {
      const [timeLeft, setTimeLeft] = useState(calculateTimeLeft(project.endTime));

      useEffect(() => {
        const timer = setTimeout(() => {
          setTimeLeft(calculateTimeLeft(project.endTime));
        }, 1000);

        // Clear timeout if the component is unmounted
        return () => clearTimeout(timer);
      });

      const timerComponents = [];
      Object.keys(timeLeft).forEach((interval) => {
        if (timeLeft[interval] === undefined || timeLeft[interval] < 0) {
            return;
        }
        timerComponents.push(
          <span key={interval}>
            {timeLeft[interval]} {interval}{" "}
          </span>
        );
      });
      
      const highestBidder = project.highestBid?.bidder?.username || 'No bids yet';
      const highestBidAmount = project.highestBid?.amount || project.startingAmount;


      return (
        <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden transition-transform transform hover:-translate-y-1">
          <div className="p-6">
            <h3 className="text-xl font-bold text-white mb-2 truncate">{project.title}</h3>
            <p className="text-gray-400 text-sm h-10 overflow-hidden text-ellipsis">
              {project.description}
            </p>

            <div className="mt-4 border-t border-gray-700 pt-4 space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">Current Bid:</span>
                <span className="font-semibold text-teal-400 text-lg">
                  ${highestBidAmount.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">Highest Bidder:</span>
                <div className="flex items-center space-x-1">
                  <UserCircleIcon className="h-4 w-4 text-gray-500" />
                  <span className="text-white font-medium">{highestBidder}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 bg-gray-900 rounded-md p-3 text-center">
              <div className="flex items-center justify-center text-red-400 text-sm font-mono">
                <ClockIcon className="h-5 w-5 mr-2" />
                {timerComponents.length ? (
                  <span>{timerComponents}</span>
                ) : (
                  <span>Auction Ended</span>
                )}
              </div>
            </div>

            <Link href={`/project/${project._id}`}>
              <div className="block w-full text-center mt-6 bg-teal-500 text-white font-semibold py-2 rounded-md hover:bg-teal-600 transition-colors">
                View & Bid
              </div>
            </Link>
          </div>
        </div>
      );
    }