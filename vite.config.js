import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' keeps asset URLs relative, so the same build works on
// GitHub Pages (https://<user>.github.io/openlocal/), Cloudflare Pages,
// a custom domain or any static folder without rebuilding.
export default defineConfig({
  plugins: [react()],
  base: './',
});
