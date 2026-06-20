import axios from 'axios';

const api = axios.create({
    baseURL: 'https://backlocationapp.onrender.com/api',
    withCredentials: true
});

export default api;