import type { Config } from 'tailwindcss'
const v = (name: string) => `rgb(var(${name}) / <alpha-value>)`
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // fixes (sur les photos et le fond général)
        ink: '#131211', coal: '#1b1a18', anthracite: '#232120', graphite: '#55514a',
        bone: '#efece6', sand: '#d8d2c8', beige: '#b9a68a', stone: '#aca69d',
        // suivent la salle (.room-*)
        wall: v('--wall'), fg: v('--fg'), mute: v('--fg-mute'), light: v('--accent'),
      },
      fontFamily: {
        display: ['"Bodoni Moda"', 'Didot', 'Georgia', 'serif'],
        sans: ['"Inter Variable"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config
