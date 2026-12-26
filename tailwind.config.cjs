const plugin = require('tailwindcss/plugin')
const flattenColorPalette = require('tailwindcss/lib/util/flattenColorPalette').default

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Share Tech', 'system-ui', 'sans-serif'],
        dynapuff: ['DynaPuff', 'system-ui', 'sans-serif'],
        silkscreen: ['Silkscreen', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [
    plugin(({ matchUtilities, theme }) => {
      // Mirror border colors into SVG frames, including hover variants and opacity modifiers.
      matchUtilities(
        { border: (value) => ({ '--icon-frame-border': value }) },
        { values: flattenColorPalette(theme('borderColor')), type: 'color' },
      )
      matchUtilities(
        { bg: (value) => ({ '--icon-frame-background': value }) },
        { values: flattenColorPalette(theme('backgroundColor')), type: 'color' },
      )
    }),
  ],
}
