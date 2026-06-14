import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authApi = {
  getMe: (params) => api.get('/auth/me', { params }),
  logout: () => api.post('/auth/logout'),
};

export const timelineApi = {
  getTimeline: (page = 1, pageSize = 20, year = null) => {
    let url = `/timeline?page=${page}&pageSize=${pageSize}`;
    if (year) url += `&year=${year}`;
    return api.get(url);
  },
  getCreatorDetail: (id) => api.get(`/timeline/creator/${id}`),
};

export const importApi = {
  uploadTakeout: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/import/takeout', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  debugParse: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/import/debug-parse', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export default api;
