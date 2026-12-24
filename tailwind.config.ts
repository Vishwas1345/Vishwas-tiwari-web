import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    // One switch between the phone layout and the laptop layout. stage.ts uses the same width.
    screens: { lg: "900px" },
    extend: {
      fontFamily: { sans: ['"Geologica Variable"', "system-ui", "sans-serif"] },
      // The colours themselves are in index.css
      colors: Object.fromEntries(["ink", "raised", "line", "mute", "paper", "gold"].map((c) => [c, `rgb(var(--${c}) / <alpha-value>)`])),
    },
  },
} satisfies Config;
