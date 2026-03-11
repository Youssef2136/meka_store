import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    server: {
        port: 3000,
        host: true,
        proxy: {
            '/api': {
                target: 'http://backend:5000',
                changeOrigin: true,
                secure: false,
            },
            '/uploads': {
                target: 'http://backend:5000',
                changeOrigin: true,
                secure: false,
            },
            '/socket.io': {
                target: 'http://backend:5000',
                changeOrigin: true,
                ws: true, // WebSocket proxy for Socket.io
            },
        },
    },
});
