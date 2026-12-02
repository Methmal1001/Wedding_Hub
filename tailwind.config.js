/** @type {import('tailwindcss').Config} */

// ---------------------------------------------------------------------------
// Wedding Hub – Royal Romance design system
// Royal wine · rose gold · champagne gold · blush pink · pearl white
//
// The original token names (rosewood / gold / blush / charcoal / ivory) are
// kept so every existing class keeps working; their values now follow the
// luxury palette. New semantic tokens (primary, accent, surface, …) are added
// for new code. Status palettes (emerald/green/red/amber/sky/rose) are
// regenerated from the design-system status colours, so existing status
// classes (bg-emerald-50, text-red-600, …) pick up the new hues automatically.
// ---------------------------------------------------------------------------

// Build a 50–900 scale around one base colour (500).
const hex = (h) => h.replace('#', '').match(/.{2}/g).map((x) => parseInt(x, 16))
const toHex = (rgb) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t))
const scale = (base) => ({
  50: mix(base, '#ffffff', 0.92),
  100: mix(base, '#ffffff', 0.84),
  200: mix(base, '#ffffff', 0.66),
  300: mix(base, '#ffffff', 0.46),
  400: mix(base, '#ffffff', 0.22),
  500: base,
  600: mix(base, '#000000', 0.12),
  700: mix(base, '#000000', 0.26),
  800: mix(base, '#000000', 0.4),
  900: mix(base, '#000000', 0.54),
  DEFAULT: base
})

const success = scale('#38845B')
const warning = scale('#D99A35')
const error = scale('#C65353')
const info = scale('#5485A8')
const wish = scale('#C65370')

export default {
  content: [
    './components/**/*.{vue,js}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './app.vue',
    './data/**/*.js'
  ],
  theme: {
    extend: {
      colors: {
        // ---- legacy tokens (used across the app) – Royal Romance values ----
        // Brand: royal wine (buttons, links, active states)
        rosewood: {
          DEFAULT: '#713449', // royal wine
          50: '#FBEFF0', // light pink
          100: '#F8E8E8', // soft rose
          200: '#EBC8CA', // blush pink
          700: '#572638', // deep burgundy (hover)
          800: '#572638',
          900: '#402433' // dark plum
        },
        // Accent: rose gold (light = champagne for dark backgrounds)
        gold: { DEFAULT: '#B98278', light: '#F0DFC0', dark: '#99675F' },
        // Romantic soft backgrounds
        blush: { DEFAULT: '#F8E8E8', light: '#FBEFF0', dark: '#EBC8CA' },
        // Mauve – used sparingly
        leaf: { DEFAULT: '#A77C91', light: '#D9C3CE', dark: '#7E5B6D' },
        ivory: '#FFFFFF', // page background – white
        charcoal: { DEFAULT: '#402433', soft: '#62545A' },

        // ---- semantic design-system tokens ----
        primary: { DEFAULT: '#713449', dark: '#572638', light: '#EBC8CA' }, // royal wine
        secondary: { DEFAULT: '#B98278', dark: '#99675F' }, // rose gold
        accent: { DEFAULT: '#D8B77C', dark: '#C4A267', light: '#F0DFC0' }, // champagne gold
        wine: '#713449',
        burgundy: '#572638',
        plum: '#402433',
        rosegold: { DEFAULT: '#B98278', dark: '#99675F' },
        champagne: { DEFAULT: '#D8B77C', light: '#F0DFC0', bg: '#F8F1E6' },
        dusty: '#D9A5AD',
        mauve: '#A77C91',
        background: '#FFFFFF',
        section: '#FDF3F1',
        alt: '#F8F1E6',
        rosebg: '#F8E8E8',
        surface: '#FFFFFF',
        foreground: '#402433',
        body: '#62545A',
        muted: '#88777D',
        faint: '#A99A9E',
        line: '#F0E4E2',
        divider: '#F0E4E2',
        field: '#E4D4D4',
        footer: '#402433',
        star: '#D8B77C',
        pending: '#C98548',
        success,
        warning,
        error,
        info,
        wish,

        // status palettes re-tuned to the design system
        emerald: success,
        green: success,
        red: error,
        amber: warning,
        sky: info,
        rose: wish
      },
      fontFamily: {
        // headings (existing font-serif classes) → Cormorant Garamond
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        heading: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        // body & all functional UI → DM Sans
        sans: ['"DM Sans"', 'Arial', 'sans-serif'],
        body: ['"DM Sans"', 'Arial', 'sans-serif'],
        // decorative accents only (quotes, romantic phrases)
        decorative: ['"Playfair Display"', 'Georgia', 'serif'],
        script: ['"Playfair Display"', 'Georgia', 'serif']
      },
      fontSize: {
        // responsive type scale (design-system sizes)
        'display': ['clamp(2.25rem, 1.4rem + 3.6vw, 4.5rem)', { lineHeight: '1.08', letterSpacing: '-0.01em' }],
        'h1': ['clamp(1.75rem, 1.3rem + 2vw, 3rem)', { lineHeight: '1.15' }],
        'h2': ['clamp(1.5rem, 1.2rem + 1.4vw, 2.375rem)', { lineHeight: '1.2' }],
        'h3': ['clamp(1.125rem, 1rem + 0.4vw, 1.375rem)', { lineHeight: '1.3' }]
      },
      boxShadow: {
        soft: '0 10px 36px -14px rgba(64, 36, 51, 0.16)',
        lift: '0 22px 54px -20px rgba(64, 36, 51, 0.3)'
      },
      maxWidth: { site: '1320px' }
    }
  },
  plugins: []
}
