module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        burgundy: {
          deep: "#64242F",
          primary: "#B44446",
          accent: "#FC8F8F",
        },
        rose: {
          light: "#DFD9D8",
        },
      }
    },
  },
  plugins: [],
}
