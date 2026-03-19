/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        isro: {
          saffron: '#FF9933',
          white: '#FFFFFF',
          blue: '#0A0E27',
          'deep-space': '#000814',
          'satellite-gray': '#8B949E',
          'neon-blue': '#00D9FF',
          'cosmic-purple': '#7B2CBF',
          'aurora-green': '#06FFA5',
        }
      },
      fontFamily: {
        orbitron: ['Orbitron', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      backgroundImage: {
        'space-gradient': 'linear-gradient(135deg, #000814 0%, #001D3D 50%, #003566 100%)',
        'aurora-gradient': 'linear-gradient(135deg, #7B2CBF 0%, #00D9FF 100%)',
        'hologram': 'linear-gradient(45deg, rgba(0,217,255,0.1) 0%, rgba(123,44,191,0.1) 100%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        glow: {
          'from': { boxShadow: '0 0 20px rgba(0,217,255,0.5)' },
          'to': { boxShadow: '0 0 40px rgba(0,217,255,0.8), 0 0 60px rgba(123,44,191,0.4)' }
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' }
        }
      }
    },
  },
  plugins: [],
}
