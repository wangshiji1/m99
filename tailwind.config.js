/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        primary: {
          50: '#E6F0FF',
          100: '#C9DFFF',
          200: '#9BC3FF',
          300: '#6BA3FF',
          400: '#3D82FF',
          500: '#165DFF',
          600: '#0E4BD4',
          700: '#0938A8',
          800: '#05267C',
          900: '#021550',
        },
        success: '#0FC6C2',
        warning: '#FF7D00',
        danger: '#F53F3F',
        info: '#165DFF',
        dark: {
          50: '#F2F3F5',
          100: '#E5E6EB',
          200: '#C9CDD4',
          300: '#86909C',
          400: '#4E5969',
          500: '#272E3B',
          600: '#1D2129',
          700: '#171A1F',
          800: '#0F172A',
          900: '#0B1222',
        }
      },
      fontFamily: {
        display: ['Rajdhani', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'glow': '0 0 20px rgba(22, 93, 255, 0.5)',
        'glow-success': '0 0 20px rgba(15, 198, 194, 0.5)',
        'glow-warning': '0 0 20px rgba(255, 125, 0, 0.5)',
        'glow-danger': '0 0 20px rgba(245, 63, 63, 0.5)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
};
