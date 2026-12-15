import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1rem",
        sm: "1.25rem",
        lg: "2rem",
      },
      screens: {
        sm: "430px",
        md: "768px",
        lg: "1024px",
        xl: "1200px",
      },
    },
    extend: {
      colors: {
        /* Tokens semânticos shadcn/ui ancorados na paleta Poki 3D */
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",

        /* Paleta explícita extraída da identidade visual Poki 3D */
        brand: {
          primary: "#813410",       // Marrom Cacau ("Poki" e juba do leão)
          primaryDark: "#69270A",   // Cacau profundo (hover/contorno)
          secondary: "#918A45",     // Verde Oliva (extrusora 3D e traço coração)
          secondaryDark: "#6B6420", // Oliva escuro (contraste AA+)
          cta: "#F69002",           // Laranja Vibrante ("3D" - botões de ação)
          ctaHover: "#DA510A",      // Coral Terracota (coração impresso 3D)
          gold: "#F8BA2E",          // Dourado Coroa
          honey: "#FCC470",         // Mel suave (rosto do leão)
          cream: "#FBE7C9",         // Creme Selo (contorno adesivo da logo)
          background: "#FDF6EC",    // Creme Baunilha (fundo principal)
          card: "#FFFFFF",          // Branco Puro (fundo de cards)
          text: "#3A1D04",          // Marrom Espresso (texto principal)
          textMuted: "#7A4E32",     // Marrom Canela (texto secundário)
          border: "#EED4B0",        // Borda creme aquecida
        },
      },
      fontFamily: {
        sans: ["var(--font-nunito)", "system-ui", "-apple-system", "sans-serif"],
        display: [
          "var(--font-fredoka)",
          "var(--font-nunito)",
          "system-ui",
          "sans-serif",
        ],
      },
      borderRadius: {
        sticker: "1.5rem", // 24px - remetendo ao selo adesivo da logo
        xl: "calc(var(--radius) + 4px)",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 4px)",
        sm: "calc(var(--radius) - 8px)",
      },
      boxShadow: {
        "poki-sm":
          "0 2px 8px -2px rgba(129, 52, 16, 0.10), 0 1px 2px rgba(58, 29, 4, 0.06)",
        "poki-card":
          "0 8px 24px -6px rgba(129, 52, 16, 0.12), 0 2px 6px -1px rgba(58, 29, 4, 0.06)",
        "poki-header": "0 4px 18px -6px rgba(129, 52, 16, 0.12)",
        "poki-cta":
          "0 4px 0 0 #B85A00, 0 8px 18px -4px rgba(246, 144, 2, 0.35)",
        "poki-cta-pressed":
          "0 1px 0 0 #B85A00, 0 3px 8px -2px rgba(246, 144, 2, 0.25)",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
