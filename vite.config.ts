import path from "path";
import react from "@vitejs/plugin-react-swc";
import { defineConfig } from "vite";

// Sharing pictures need a full address. Vercel provides the site's own address while building.
const site = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export default defineConfig({
  plugins: [
    react(),
    { name: "site-address", transformIndexHtml: (html) => html.replaceAll("%SITE%", site ? `https://${site}` : "") },
  ],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
});
