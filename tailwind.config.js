export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Mona Sans Variable"', "system-ui", "sans-serif"],
        familias: ['"Urbanist Variable"', "system-ui", "sans-serif"],
      },
      colors: {
        // El color de marca de la app. Toda la interfaz usa "violet-*",
        // así que cambiarlo aquí lo cambia en todas las pantallas.
        violet: {
          50: "#f0f2ff", 100: "#e2e6ff", 200: "#c9d0ff", 300: "#a4aeff", 400: "#7a85fb",
          500: "#4a55f0", 600: "#3a46f2", 700: "#2c36d1", 800: "#262fa6", 900: "#232b82",
        },
        tinta: "#17181c",
      },
    },
  },
  plugins: [],
}
