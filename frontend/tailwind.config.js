/** @type {import('tailwindcss').Config} */
export default {
    content: [
      "./index.html",
      "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
      extend: {
        colors: {
          japandi: {
            bg: '#faf9f6',
            card: '#ffffff',
            primary: '#1b4332',
            primaryHover: '#2d6a4f',
            accent: '#d8f3dc',
            border: '#e7e5e4',
            muted: '#78716c',
            dark: '#1c1917',
          }
        }
      },
    },
    plugins: [],
  }