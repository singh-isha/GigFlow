import api from '@/lib/axios';

    export const getWalletTransactions = async () => {
      try {
        const response = await api.get('/wallet/transactions');
        return response.data;
      } catch (error) {
        console.error('Failed to fetch wallet transactions:', error);
        throw error;
      }
    };

    export const rechargeWallet = async (amount) => {
      try {
        const response = await api.post('/wallet/recharge', { amount });
        return response.data;
      } catch (error) {
        console.error('Failed to recharge wallet:', error);
        throw new Error(error.response?.data?.message || 'An error occurred during recharge.');
      }
    };

    export const withdrawFromWallet = async (amount) => {
      try {
        const response = await api.post('/wallet/withdraw', { amount });
        return response.data;
      } catch (error) {
        console.error('Failed to withdraw from wallet:', error);
        throw new Error(error.response?.data?.message || 'An error occurred during withdrawal.');
      }
    };