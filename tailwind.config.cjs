module.exports = {
  content: [
    './index.html',
    './app/index.html',
    './bascont/index.html',
    './correos_cor/index.html',
    './gestor/index.html',
    './assets/**/*.js'
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a'
        },
        income: {
          light: '#ecfdf5',
          DEFAULT: '#10b981',
          dark: '#047857'
        },
        expense: {
          light: '#fef2f2',
          DEFAULT: '#ef4444',
          dark: '#b91c1c'
        },
        total: {
          light: '#eff6ff',
          DEFAULT: '#3b82f6',
          dark: '#1d4ed8'
        },
        sec: {
          50: '#eff6ff',
          500: '#3b82f6',
          600: '#2563eb'
        },
        n8n: {
          50: '#fff1f2',
          100: '#ffe4e6',
          500: '#f43f5e',
          600: '#e11d48',
          700: '#be123c'
        }
      }
    }
  }
};
