import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/arcgis-proxy-gis12': {
        target: 'https://gis12.smartgeoapps.com',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/arcgis-proxy-gis12/, ''),
      },
      '/arcgis-proxy': {
        target: 'https://gis9.smartgeoapps.com',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/arcgis-proxy/, ''),
      },
      '/arcgis-proxy-gis15': {
        target: 'https://gis15.smartgeoapps.com',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/arcgis-proxy-gis15/, ''),
        headers: {
          'Origin': 'http://localhost:5174',
          'Referer': 'https://gis15.smartgeoapps.com/'
        }
      }
    }
  }
})
