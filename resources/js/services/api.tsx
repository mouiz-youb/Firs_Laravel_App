// import axios from 'axios';

// const api = axios.create({
//     baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
//     headers: {
//         'Content-Type': 'application/json',
//         'Accept': 'application/json',
//     },
//     withCredentials: true, // Important for Sanctum cookies
// });

// // Request interceptor - Add auth token
// api.interceptors.request.use((config) => {
//     const token = localStorage.getItem('auth_token');
//     if (token) {
//         config.headers.Authorization = `Bearer ${token}`;
//     }
//     return config;
// });

// // Response interceptor - Handle 401
// api.interceptors.response.use(
//     (response) => response,
//     (error) => {
//         if (error.response?.status === 401) {
//             localStorage.removeItem('auth_token');
//             localStorage.removeItem('user');
//             window.location.href = '/login';
//         }
//         return Promise.reject(error);
//     }
// );

// export default api;

// export const authApi = {
//     googleOneTap: (credential: string) => 
//         api.post('/auth/google/one-tap', { credential }),
//     googleAuthCode: (code: string) => 
//         api.post('/auth/google/callback', { code }),
//     getMe: () => api.get('/user'),
//     logout: () => api.post('/logout'),
// };