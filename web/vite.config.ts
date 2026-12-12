/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The app's pure TypeScript logic (seeded random, arithmetic generator, answer
// checking, dates) lives in ../src/lib. Instead of copying it, the website
// imports it through the "@shared" alias, so a fix there fixes both apps.
const shared = fileURLToPath(new URL('../src/lib', import.meta.url));

export default defineConfig({
  // GitHub Pages serves the site from /daily-drill/. The deploy workflow sets
  // BASE_PATH; locally it is just "/".
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
  resolve: { alias: { '@shared': shared } },
  server: { fs: { allow: ['..'] } },
  test: { environment: 'jsdom', include: ['src/**/*.test.{ts,tsx}'] },
});
