import api from '@/lib/axios';

    export const getUserProfile = async () => {
      try {
        const response = await api.get('/users/profile');
        return response.data;
      } catch (error) {
        console.error('Failed to fetch user profile:', error);
        throw error;
      }
    };

    export const updateUserProfile = async (profileData) => {
      try {
        const response = await api.put('/users/profile', profileData);
        return response.data;
      } catch (error) {
        console.error('Failed to update user profile:', error);
        throw new Error(error.response?.data?.message || 'An error occurred while updating the profile.');
      }
    };