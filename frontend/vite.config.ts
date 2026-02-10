import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
	plugins: [react()],
	server: {
		host: '0.0.0.0',
		port: 5173,
		watch: {
			usePolling: true,
			interval: 1000, // Reduce polling frequency (default is 100ms)
		},
	},
	optimizeDeps: {
		// Pre-bundle heavy dependencies upfront
		include: ['react', 'react-dom', 'react-router-dom', 'antd', '@ant-design/icons', '@ant-design/charts', 'zustand'],
	},
	cacheDir: '/tmp/.vite', // Use container's fast tmpfs for cache
});
