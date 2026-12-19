/** @type {import('tailwindcss').Config} */
const token = (name) => ({ opacityValue }) => {
  const opacity = Number(opacityValue);
  return opacityValue === undefined || !Number.isFinite(opacity)
    ? `var(--${name})`
    : `color-mix(in oklch, var(--${name}) ${opacity * 100}%, transparent)`;
};

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        background: token("background"), foreground: token("foreground"),
        card: token("card"), "card-foreground": token("card-foreground"),
        popover: token("popover"), "popover-foreground": token("popover-foreground"),
        primary: token("primary"), "primary-foreground": token("primary-foreground"),
        secondary: token("secondary"), "secondary-foreground": token("secondary-foreground"),
        muted: token("muted"), "muted-foreground": token("muted-foreground"),
        accent: token("accent"), "accent-foreground": token("accent-foreground"),
        destructive: token("destructive"), "destructive-foreground": token("destructive-foreground"),
        border: token("border"), input: token("input"), ring: token("ring"),
        appbg: "var(--background)", surface: "var(--card)", field: "var(--secondary)",
        "accent-light": "var(--primary)", textmain: "var(--foreground)", textmuted: "var(--muted-foreground)",
      },
      boxShadow: {
        xs: "var(--shadow-xs)", sm: "var(--shadow-sm)", md: "var(--shadow-md)", lg: "var(--shadow-lg)",
        soft: "var(--shadow-md)",
      },
      borderRadius: { xl: "var(--radius)", lg: "calc(var(--radius) - 2px)" },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        mono: ["Geist Mono", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
