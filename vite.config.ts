import path from "path";
import react from "@vitejs/plugin-react-swc";
import { defineConfig } from "vite";

// Sharing pictures need a full address. Netlify provides the site's own address while building.
const site = process.env.URL;

export default defineConfig({
  plugins: [
    react(),
    {
      // The 3D code, and the font, download together with the page instead of after it
      name: "early-downloads",
      transformIndexHtml: {
        order: "post",
        handler: (_, { bundle }) => {
          const files = Object.values(bundle ?? {}), stage = files.find((f) => f.type === "chunk" && f.name === "stage"), font = files.find((f) => /geologica-latin-wght.*woff2$/.test(f.fileName));
          if (stage?.type !== "chunk" || !font) return [];
          const code = [stage.fileName, ...stage.imports.filter((name) => { const f = bundle![name]; return f.type === "chunk" && !f.isEntry; })];
          return [
            ...code.map((name) => ({ tag: "link", attrs: { rel: "modulepreload", crossorigin: true, href: `/${name}` }, injectTo: "head" as const })),
            { tag: "link", attrs: { rel: "preload", as: "font", type: "font/woff2", crossorigin: true, href: `/${font.fileName}` }, injectTo: "head" as const },
          ];
        },
      },
    },
    { name: "site-address", transformIndexHtml: (html) => html.replaceAll("%SITE%", site ?? "") },
  ],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
});
