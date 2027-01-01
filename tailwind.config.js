export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        emer: "#064E3B",
        "emer-deep": "#042F24",
        lagoon: "#0D9488",
        "lagoon-bright": "#14B8A6",
        gold: "#F59E0B",
        "gold-deep": "#D97706",
        coral: "#F43F5E",
        sand: "#FAF8F4",
        jungle: "#06110E",
      },
      fontFamily: {
        display: ["Playfair Display", "serif"],
        sans: ["Plus Jakarta Sans", "Inter", "sans-serif"],
      },
      boxShadow: {
        glow: "0 10px 40px -10px rgba(245, 158, 11, 0.45)",
        "glow-teal": "0 10px 40px -10px rgba(20, 184, 166, 0.4)",
        glass: "0 20px 50px -20px rgba(6, 78, 59, 0.18)",
      },
      animation: {
        "float-slow": "float 8s ease-in-out infinite",
        "float-delayed": "float 10s ease-in-out 2s infinite",
        "pulse-soft": "pulseSoft 3s ease-in-out infinite",
        shimmer: "shimmer 2.2s linear infinite",
        gradient: "gradientShift 10s ease infinite",
        "ken-burns": "kenBurns 18s ease-in-out infinite alternate",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px) translateX(0px)" },
          "50%": { transform: "translateY(-18px) translateX(8px)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.65", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.06)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        gradientShift: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        kenBurns: {
          "0%": { transform: "scale(1) translate(0, 0)" },
          "100%": { transform: "scale(1.1) translate(-1%, -1%)" },
        },
      },
    },
  },
};
