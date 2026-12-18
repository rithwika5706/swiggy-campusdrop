/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        swiggy: "#fc8019",
        ink: "#282c3f",
        muted: "#686b78",
        line: "#e9e9eb"
      },
      boxShadow: {
        soft: "0 4px 24px rgba(40, 44, 63, .08)"
      }
    }
  },
  plugins: []
};
