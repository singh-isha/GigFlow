import api from '@/lib/axios';

    export const placeBid = async (projectId, amount) => {
      try {
        const response = await api.post('/bids', { projectId, amount });
        return response.data;
      } catch (error) {
        console.error('Failed to place bid:', error);
        // Rethrow with a more user-friendly message if available
        throw new Error(error.response?.data?.message || 'An error occurred while placing the bid.');
      }
    };


    export const getMyBids = async () => {
      try {
        const response = await api.get('/bids/my-bids');
        return response.data;
      } catch (error) {
        console.error('Failed to fetch user bids:', error);
        throw error;
      }
    };