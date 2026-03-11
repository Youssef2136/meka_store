import axios from 'axios';

// All API calls go through this central instance.
// The Vite proxy handles routing /api/* → backend:5000
const api = axios.create({
    baseURL: '/',
    withCredentials: true,
});

export default api;

// ── Products ────────────────────────────────────────────────────────────────
export const getProducts = (params = {}) => api.get('/api/products', { params });
export const getProduct = (id) => api.get(`/api/products/${id}`);
export const createProduct = (data) => api.post('/api/products', data);
export const updateProduct = (id, data) => api.patch(`/api/products/${id}`, data);
export const deleteProduct = (id) => api.delete(`/api/products/${id}`);

// ── Categories ──────────────────────────────────────────────────────────────
export const getCategories = () => api.get('/api/categories');
export const createCategory = (data) => api.post('/api/categories', data);
export const updateCategory = (id, data) => api.patch(`/api/categories/${id}`, data);
export const deleteCategory = (id) => api.delete(`/api/categories/${id}`);

// ── Cart ────────────────────────────────────────────────────────────────────
export const getCart = () => api.get('/api/cart');
export const addToCart = (data) => api.post('/api/cart/add', data);
export const updateCart = (data) => api.patch('/api/cart/update', data);
export const removeFromCart = (data) => api.delete('/api/cart/remove', { data });
export const clearCart = () => api.delete('/api/cart/clear');
export const syncCart = (items) => api.post('/api/cart/sync', { items });

// ── Wishlist ────────────────────────────────────────────────────────────────
export const getWishlist = () => api.get('/api/wishlist');
export const addToWishlist = (productId) => api.post('/api/wishlist/add', { productId });
export const removeFromWishlist = (productId) => api.delete(`/api/wishlist/remove/${productId}`);

// ── Orders ──────────────────────────────────────────────────────────────────
export const getOrders = (params = {}) => api.get('/api/orders', { params });
export const getMyOrders = () => api.get('/api/orders/mine');
export const createOrder = (data) => api.post('/api/orders', data);
export const updateOrderStatus = (id, status) => api.patch(`/api/orders/${id}/status`, { status });

// ── Coupons ─────────────────────────────────────────────────────────────────
export const getCoupons = () => api.get('/api/coupons');
export const createCoupon = (data) => api.post('/api/coupons', data);
export const deleteCoupon = (id) => api.delete(`/api/coupons/${id}`);
export const verifyCoupon = (code) => api.post('/api/coupons/verify', { code });

// ── Reviews ─────────────────────────────────────────────────────────────────
export const getReviews = (params = {}) => api.get('/api/reviews', { params });
export const getProductReviews = (productId) => api.get(`/api/reviews/product/${productId}`);
export const submitReview = (data) => api.post('/api/reviews', data);
export const updateReviewStatus = (id, status) => api.patch(`/api/reviews/${id}/status`, { status });

// ── Users ────────────────────────────────────────────────────────────────────
export const getUsers = (params = {}) => api.get('/api/users', { params });
export const updateUserRole = (id, role) => api.patch(`/api/users/${id}/role`, { role });

// ── Auth ─────────────────────────────────────────────────────────────────────
export const syncUser = (data = {}) => api.post('/api/auth/sync', data);
export const getMe = () => api.get('/api/auth/me');
export const updateMe = (data) => api.patch('/api/auth/me', data);
export const sessionLogin = () => api.post('/api/auth/session-login');
export const sessionStatus = () => api.get('/api/auth/session-status');
export const sessionLogout = () => api.post('/api/auth/session-logout');

// ── Dashboard ────────────────────────────────────────────────────────────────
export const getDashboardStats = () => api.get('/api/dashboard/stats');
export const getDashboardUsers = (params = {}) => api.get('/api/dashboard/users', { params });
