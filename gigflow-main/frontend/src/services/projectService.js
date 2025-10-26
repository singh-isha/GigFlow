import api from '@/lib/axios';

    export const getActiveProjects = async () => {
      try {
        const response = await api.get('/projects');
        return response.data;
      } catch (error) {
        console.error('Failed to fetch active projects:', error);
        // In a real app, you might want to throw the error to be handled by the component
        // throw error; 
        return []; // Return empty array on failure
      }
    };


    // ADD THIS NEW FUNCTION
    export const getProjectById = async (projectId) => {
      try {
        const response = await api.get(`/projects/${projectId}`);
        // The backend returns an object { project, bids }
        return response.data;
      } catch (error) {
        console.error(`Failed to fetch project ${projectId}:`, error);
        throw error; // Throw error to be caught by the component
      }
    };


    export const getMyPostedProjects = async () => {
      try {
        const response = await api.get('/projects/my-posted');
        return response.data;
      } catch (error) {
        console.error('Failed to fetch posted projects:', error);
        throw error;
      }
    };


    // VVV ADD THIS ENTIRE FUNCTION VVV
export const getMyWonProjects = async () => {
  try {
    const response = await api.get('/projects/my-won');
    return response.data;
  } catch (error) {
    console.error('Failed to fetch won projects:', error);
    throw error;
  }
};


    export const createProject = async (formData) => {
      try {
        // We pass the formData object directly to axios.
        // The 'Content-Type' will be automatically set to 'multipart/form-data'.
        const response = await api.post('/projects', formData);
        return response.data;
      } catch (error) {
        console.error('Failed to create project:', error);
        throw new Error(error.response?.data?.message || 'An error occurred while posting the project.');
      }
    };