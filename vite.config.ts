import { defineConfig } from 'vite';

// The app is published at https://abdullah4english.github.io/free-library/
export default defineConfig({
  base: '/free-library/',
  build: { outDir: 'dist', assetsDir: 'assets', target: 'es2020' },
});
