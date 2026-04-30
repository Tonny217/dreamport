const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const getToken = () => localStorage.getItem('dreamport_token');

const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getToken();
  const isFormData = options.body instanceof FormData;

  const config = {
    headers: {
      ...(!isFormData && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers
    },
    ...options
  };

  if (config.body && typeof config.body === 'object' && !isFormData) {
    config.body = JSON.stringify(config.body);
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Something went wrong');
    return data;
  } catch (error) {
    if (error.message === 'Failed to fetch') throw new Error('Cannot connect to server.');
    throw error;
  }
};

export const authAPI = {
  register: (userData) => apiRequest('/auth/register', { method: 'POST', body: userData }),
  login: (credentials) => apiRequest('/auth/login', { method: 'POST', body: credentials }),
  getMe: () => apiRequest('/auth/me'),
};

export const opportunityAPI = {
  getAll: (params = {}) => {
    const cleanParams = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') cleanParams[key] = value;
    });
    const query = new URLSearchParams(cleanParams).toString();
    return apiRequest(`/opportunities${query ? '?' + query : ''}`);
  },
  getById: (id) => apiRequest(`/opportunities/${id}`),
  getFilters: () => apiRequest('/opportunities/filters/options'),
};

export const applicationAPI = {
  apply: (opportunityId) => apiRequest('/applications', { method: 'POST', body: { opportunityId } }),
  getMyApplications: () => apiRequest('/applications/my-applications'),
  checkApplied: (opportunityId) => apiRequest(`/applications/check/${opportunityId}`),
  toggleSave: (opportunityId) => apiRequest('/applications/save', { method: 'POST', body: { opportunityId } }),
  getSaved: () => apiRequest('/applications/saved/list'),
  checkSaved: (opportunityId) => apiRequest(`/applications/saved/check/${opportunityId}`),
};

export const userAPI = {
  updateProfile: (data) => apiRequest('/users/profile', { method: 'PUT', body: data }),
  getStats: () => apiRequest('/users/stats'),
};

export const uploadAPI = {
  uploadDocument: async (file, type, name) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    formData.append('name', name);
    const token = getToken();
    const url = `${API_BASE_URL}/upload/document`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: formData
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Upload failed' }));
      throw new Error(error.message || 'Upload failed');
    }
    return response.json();
  },
  getDocuments: () => apiRequest('/upload/documents'),
  deleteDocument: (documentId) => apiRequest(`/upload/document/${documentId}`, { method: 'DELETE' }),
};

export const adminAPI = {
  getStats: () => apiRequest('/admin/stats'),
  getUsers: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/admin/users?${query}`);
  },
  getApplications: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/admin/applications${query ? '?' + query : ''}`);
  },
  updateApplicationStatus: (id, data) => apiRequest(`/admin/applications/${id}/status`, { method: 'PUT', body: data }),
  createOpportunity: (data) => apiRequest('/admin/opportunities', { method: 'POST', body: data }),
  updateOpportunity: (id, data) => apiRequest(`/admin/opportunities/${id}`, { method: 'PUT', body: data }),
  deleteOpportunity: (id) => apiRequest(`/admin/opportunities/${id}`, { method: 'DELETE' }),
};

export const adminUploadAPI = {
  getAllDocuments: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/upload/admin/documents${query ? '?' + query : ''}`);
  },
  verifyDocument: (documentId, verified, notes) => 
    apiRequest(`/upload/admin/document/${documentId}/verify`, { 
      method: 'PUT', 
      body: { verified, notes } 
    }),
  getStats: () => apiRequest('/upload/admin/stats'),
};
export const siteSettingsAPI = {
  get: () => apiRequest('/site-settings'),
  update: (data) => apiRequest('/site-settings', { method: 'PUT', body: data }),
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    const token = getToken();
    const res = await fetch(`${API_BASE_URL}/site-settings/upload`, {
      method: 'POST',
      headers: { ...(token && { Authorization: `Bearer ${token}` }) },
      body: formData
    });
    return res.json();
  },
  uploadForm: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const token = getToken();
    const res = await fetch(`${API_BASE_URL}/site-settings/upload-form`, {
      method: 'POST',
      headers: { ...(token && { Authorization: `Bearer ${token}` }) },
      body: formData
    });
    return res.json();
  }
};

export default apiRequest;