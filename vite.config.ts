import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '', '');
  const mlTarget = env.VITE_ML_BACKEND_URL || 'http://localhost:8000';

  return {
    plugins: [react()],
    define: {
      'process.env.API_KEY': JSON.stringify(env.API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
    },
    server: {
      proxy: {
        '/api/ml': {
          target: mlTarget,
          changeOrigin: true,
        },
        '/health': {
          target: mlTarget,
          changeOrigin: true,
        },
      },
    },
  }
})