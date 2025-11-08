module.exports = {
  purge: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#2563eb', // blue-600
        'primary-dark': '#1d4ed8', // blue-700
        accent: '#f59e0b', // amber-500
        success: '#22c55e', // green-500
        warning: '#f59e0b', // amber-500
        danger: '#ef4444', // red-500
        muted: '#6b7280', // gray-500
        'muted-dark': '#4b5563', // gray-600
      },
      boxShadow: {
        'soft': '0 10px 15px -3px rgba(0,0,0,.1), 0 4px 6px -2px rgba(0,0,0,.05)',
        'elevated': '0 20px 25px -5px rgba(0,0,0,.1), 0 10px 10px -5px rgba(0,0,0,.04)'
      },
      borderRadius: {
        'xl': '1rem',
      },
      transitionProperty: {
        'colors-transform': 'color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform'
      }
    },
  },
  variants: {
    extend: {
      opacity: ['disabled'],
    }
  },
  // Removed tailwindcss-font-inter to avoid external font 404s
  plugins: [],
}
