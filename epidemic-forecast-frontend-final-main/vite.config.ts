import { defineConfig } from "vite";
// Use the SWC-based React plugin which is present in devDependencies.
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  root: ".",
  server: {
    port: 8080,
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "client"),
      "@shared": path.resolve(__dirname, "shared"),
    },
  },
});

