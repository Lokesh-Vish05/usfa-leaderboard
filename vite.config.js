import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// GitHub Pages serves the site at /usfa-leaderboard/, so the base needs
// to match. Vite uses this to prefix all asset URLs in the build output.
export default defineConfig({
    plugins: [react()],
    base: '/usfa-leaderboard/',
});
