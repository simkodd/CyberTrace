import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // npm run dev: send /api calls to the CyberTrace API (cd server && npm start)
  server: { proxy: { "/api": "http://localhost:8080" } },
});
