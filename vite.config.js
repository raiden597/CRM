import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Only used when running `vite` directly (not `vercel dev`)
  // vercel dev handles routing automatically via vercel.json
  server: {
    port: 5173,
  },
});
