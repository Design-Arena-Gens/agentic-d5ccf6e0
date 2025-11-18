import type { Config } from 'tailwindcss';

export default {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef6ff',
          100: '#d9eaff',
          200: '#bcd9ff',
          300: '#8ec2ff',
          400: '#5aa1ff',
          500: '#2a7dff',
          600: '#1f5fe6',
          700: '#1b4dc2',
          800: '#1a409b',
          900: '#193876'
        }
      }
    }
  },
  plugins: []
} satisfies Config;
