import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,js,jsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      colors: {
        ink: {
          DEFAULT: "#0B1020",
          soft: "#1A2040",
          muted: "#6B7290",
        },
        royal: {
          50: "#EEF2FF",
          100: "#E0E7FF",
          200: "#C7D2FE",
          300: "#A5B4FC",
          400: "#818CF8",
          500: "#6366F1",
          600: "#4F46E5",
          700: "#4338CA",
          800: "#3730A3",
          900: "#1E1B4B",
        },
        cream: "#FBF8F3",
        sand: "#F3EEE5",
      },
      boxShadow: {
        soft: "0 10px 40px -10px rgba(31,38,135,0.15)",
        glow: "0 20px 80px -20px rgba(99,102,241,0.45)",
        card: "0 1px 2px rgba(16,24,40,0.04), 0 8px 24px -6px rgba(16,24,40,0.08)",
      },
      backgroundImage: {
        "royal-blur":
          "radial-gradient(60% 60% at 0% 0%, rgba(99,102,241,0.35) 0%, rgba(99,102,241,0) 60%), radial-gradient(50% 50% at 100% 100%, rgba(79,70,229,0.30) 0%, rgba(79,70,229,0) 60%)",
        "noise":
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.04 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
      },
      animation: {
        "fade-up": "fadeUp 0.7s cubic-bezier(.2,.7,.2,1) both",
        "fade-in": "fadeIn 0.6s ease-out both",
        "float": "float 6s ease-in-out infinite",
        "shimmer": "shimmer 2.4s linear infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
