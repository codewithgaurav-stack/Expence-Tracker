import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000', // Agar tumhara backend port 5000 par chal raha hai
        changeOrigin: true,
        secure: false,
      }
    }
  }
})