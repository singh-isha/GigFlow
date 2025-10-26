 import axios from 'axios';

    const api = axios.create({
      baseURL: 'http://localhost:5000/api', // Your backend API base URL
      headers: {
        'Content-Type': 'application/json',
      },
    });

    /**
      INTERCEPTORS
      Here we can intercept requests and responses before they are handled by `then` or `catch`.
      This is the perfect place to inject the auth token into requests.
    */
    api.interceptors.request.use(
      (config) => {
        // We will get the token from localStorage (or context in the future)
        const token = localStorage.getItem('token');
        if (token) {
          // If the token exists, add it to the Authorization header
          config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    export default api;
