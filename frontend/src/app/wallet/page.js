'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { getWalletTransactions, rechargeWallet, withdrawFromWallet } from '@/services/walletService';
import { ArrowDownIcon, ArrowUpIcon, BanknotesIcon } from '@heroicons/react/24/outline';

export default function WalletPage() {
  const { user, isAuthenticated, loading: authLoading, updateUserInContext } = useAuth();
  const router = useRouter();
  
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [amount, setAmount] = useState('');
  const [action, setAction] = useState('recharge'); // 'recharge' or 'withdraw'
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    if (isAuthenticated) {
      const fetchTransactions = async () => {
        try {
          setLoading(true);
          const data = await getWalletTransactions();
          setTransactions(data);
        } catch (err) {
          setError('Failed to load transaction history.');
        } finally {
          setLoading(false);
        }
      };
      fetchTransactions();
    }
  }, [isAuthenticated]);
  
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    setIsSubmitting(true);
    
    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setFormError('Please enter a valid, positive amount.');
      setIsSubmitting(false);
      return;
    }
    
    try {
      let result;
      if (action === 'recharge') {
        result = await rechargeWallet(numericAmount);
        setFormSuccess(`Successfully added $${numericAmount.toFixed(2)} to your wallet.`);
      } else {
        result = await withdrawFromWallet(numericAmount);
        setFormSuccess(`Successfully withdrew $${numericAmount.toFixed(2)}.`);
      }
      
      // Update user context with new wallet balance
      updateUserInContext({ walletAmount: result.walletAmount, moneyInUse: result.moneyInUse });

      // Refresh transactions list
      const updatedTransactions = await getWalletTransactions();
      setTransactions(updatedTransactions);
      setAmount('');

    } catch(err) {
      setFormError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };


  if (authLoading || !user) {
    return <div className="text-center text-white">Loading wallet...</div>;
  }

  return (
    <div className="text-white space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Your Wallet</h1>
        <p className="text-gray-400 mt-1">Manage your funds and view your transaction history.</p>
      </div>

      {/* Balances & Form Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Balances */}
        <div className="lg:col-span-1 space-y-4">
            <div className="bg-gray-800 p-6 rounded-lg">
                <p className="text-gray-400 text-sm">Total Balance</p>
                <p className="text-3xl font-bold text-teal-400">${user.walletAmount.toFixed(2)}</p>
            </div>
            <div className="bg-gray-800 p-6 rounded-lg">
                <p className="text-gray-400 text-sm">Available Funds</p>
                <p className="text-2xl font-semibold text-white">${(user.walletAmount - user.moneyInUse).toFixed(2)}</p>
            </div>
            <div className="bg-gray-800 p-6 rounded-lg">
                <p className="text-gray-400 text-sm">In Use for Bids</p>
                <p className="text-2xl font-semibold text-yellow-400">${user.moneyInUse.toFixed(2)}</p>
            </div>
        </div>

        {/* Recharge/Withdraw Form */}
        <div className="lg:col-span-2 bg-gray-800 p-6 rounded-lg">
            <form onSubmit={handleFormSubmit}>
                <h2 className="text-xl font-semibold mb-4">Manage Funds</h2>
                <div className="flex space-x-4 mb-4">
                   <button type="button" onClick={() => setAction('recharge')} className={`w-full py-2 rounded-md transition-colors ${action === 'recharge' ? 'bg-teal-500 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}>Recharge</button>
                   <button type="button" onClick={() => setAction('withdraw')} className={`w-full py-2 rounded-md transition-colors ${action === 'withdraw' ? 'bg-yellow-500 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}>Withdraw</button>
                </div>
                <div>
                  <label htmlFor="amount" className="sr-only">Amount</label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                       <span className="text-gray-400">$</span>
                    </div>
                    <input
                       type="number"
                       name="amount"
                       id="amount"
                       value={amount}
                       onChange={(e) => setAmount(e.target.value)}
                       className="w-full pl-7 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                       placeholder="0.00"
                       step="0.01"
                       required
                    />
                  </div>
                </div>
                
                {formError && <p className="text-sm text-red-400 mt-2 text-center">{formError}</p>}
                {formSuccess && <p className="text-sm text-green-400 mt-2 text-center">{formSuccess}</p>}
                
                <button type="submit" disabled={isSubmitting} className="w-full mt-4 py-2 font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50">
                    {isSubmitting ? 'Processing...' : (action === 'recharge' ? 'Add to Wallet' : 'Withdraw Funds')}
                </button>
            </form>
        </div>
      </div>
      
      {/* Transaction History */}
      <div className="bg-gray-800 p-6 rounded-lg">
        <h2 className="text-xl font-semibold mb-4">Transaction History</h2>
        <div className="space-y-3">
          {loading && <p>Loading history...</p>}
          {error && <p className="text-red-400">{error}</p>}
          {!loading && transactions.length > 0 ? (
            transactions.map(tx => (
              <div key={tx._id} className="flex justify-between items-center p-3 bg-gray-700/50 rounded-md">
                <div className="flex items-center space-x-3">
                    {tx.amount > 0 ? <ArrowUpIcon className="h-6 w-6 text-green-400 bg-green-500/10 p-1 rounded-full"/> : <ArrowDownIcon className="h-6 w-6 text-red-400 bg-red-500/10 p-1 rounded-full"/>}
                    <div>
                        <p className="font-semibold capitalize">{tx.type.replace('_', ' ')}</p>
                        <p className="text-xs text-gray-400">{tx.description}</p>
                    </div>
                </div>
                <div className="text-right">
                    <p className={`font-bold ${tx.amount > 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {tx.amount > 0 ? `+$${tx.amount.toFixed(2)}` : `-$${Math.abs(tx.amount).toFixed(2)}`}
                    </p>
                    <p className="text-xs text-gray-400">{new Date(tx.createdAt).toLocaleString()}</p>
                </div>
              </div>
            ))
          ) : (
            !loading && <p className="text-gray-400">No transactions found.</p>
          )}
        </div>
      </div>
    </div>
  );
}