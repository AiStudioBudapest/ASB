import type { Config } from 'tailwindcss'
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#080606', coal: '#110c0c', anthracite: '#1b1414', graphite: '#33332f',
        bone: '#f1ede6', sand: '#d8cfc0', beige: '#b9a68a', stone: '#8d887e', crimson: '#e1262d', wine: '#5a070c',
      },
      fontFamily: {
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
        impact: ['Anton', 'Impact', 'Arial Narrow', 'sans-serif'],
        sans: ['"Inter Variable"', 'system-ui', 'sans-serif'],
      },
      letterSpacing: { wider2: '0.22em' },
    },
  },
  plugins: [],
}
export default config
