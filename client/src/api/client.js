import axios from 'axios';

const api = axios.create({ baseURL: `${import.meta.env.VITE_API_URL || ''}/api` });

// Attach the JWT to every request if the user is logged in
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is expired/invalid, log the user out
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

/** Turns an axios error into a readable message for the UI. */
export function getErrorMessage(err) {
  const data = err.response?.data;
  if (data?.errors?.length) return data.errors.map((e) => e.message).join(', ');
  if (data?.message) return data.message;
  if (err.request && !err.response) return 'Cannot reach the server. Is the backend running?';
  return 'Something went wrong';
}

export const authApi = {
  register: (body) => api.post('/auth/register', body),
  login: (body) => api.post('/auth/login', body),
  me: () => api.get('/auth/me'),
};

export const applicationsApi = {
  list: (params) => api.get('/applications', { params }),
  stats: () => api.get('/applications/stats'),
  create: (body) => api.post('/applications', body),
  update: (id, body) => api.put(`/applications/${id}`, body),
  remove: (id) => api.delete(`/applications/${id}`),
};

export const STATUSES = ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];
