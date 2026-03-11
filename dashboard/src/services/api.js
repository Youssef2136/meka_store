import axios from 'axios';

const api = axios.create({
    baseURL: '/',
    withCredentials: true,
});

export default api;

// ── Dashboard ────────────────────────────────────────────────────────────────
export const getDashboardStats = () => api.get('/api/dashboard/stats');
export const getDashboardUsers = (params = {}) => api.get('/api/dashboard/users', { params });
export const resetDashboardStats = () => api.post('/api/dashboard/reset-stats');

// ── Products ─────────────────────────────────────────────────────────────────
export const getProducts = (params = {}) => api.get('/api/products', { params });
export const createProduct = (data) => api.post('/api/products', data);
export const updateProduct = (id, data) => api.patch(`/api/products/${id}`, data);
export const deleteProduct = (id) => api.delete(`/api/products/${id}`);

// ── Categories ────────────────────────────────────────────────────────────────
export const getCategories = () => api.get('/api/categories');
export const createCategory = (data) => api.post('/api/categories', data);
export const updateCategory = (id, data) => api.patch(`/api/categories/${id}`, data);
export const deleteCategory = (id) => api.delete(`/api/categories/${id}`);

// ── Orders ────────────────────────────────────────────────────────────────────
export const getOrders = (params = {}) => api.get('/api/orders', { params });
export const updateOrderStatus = (id, status) => api.patch(`/api/orders/${id}/status`, { status });
export const deleteOrder = (id) => api.delete(`/api/orders/${id}`);

// ── Users ─────────────────────────────────────────────────────────────────────
export const getUsers = (params = {}) => api.get('/api/users', { params });
export const updateUserRole = (id, role) => api.patch(`/api/users/${id}/role`, { role });

// ── Coupons ───────────────────────────────────────────────────────────────────
export const getCoupons = () => api.get('/api/coupons');
export const createCoupon = (data) => api.post('/api/coupons', data);
export const deleteCoupon = (id) => api.delete(`/api/coupons/${id}`);

// ── Reviews ───────────────────────────────────────────────────────────────────
export const getReviews = (params = {}) => api.get('/api/reviews', { params });
export const submitReview = (data) => api.post('/api/reviews', data);
export const updateReviewStatus = (id, status) => api.patch(`/api/reviews/${id}/status`, { status });
export const deleteReview = (id) => api.delete(`/api/reviews/${id}`);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const sessionLogin = () => api.post('/api/auth/session-login');
export const sessionStatus = () => api.get('/api/auth/session-status');
export const sessionLogout = () => api.post('/api/auth/session-logout');
export const syncUser = (d) => api.post('/api/auth/sync', d);
