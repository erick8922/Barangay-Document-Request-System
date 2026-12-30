import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // The backend only allows this address (CLIENT_URL), so do not switch ports
  server: { port: 5173, strictPort: true },
});