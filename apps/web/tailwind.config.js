/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        border: "var(--color-border)",
        ring: "var(--ring)",
      },
      fontFamily: {
        anek: ["var(--font-anek-bangla)", "sans-serif"], // ← aqui sim é importante aspas simples
      },
    },
  },
  plugins: [],
};
