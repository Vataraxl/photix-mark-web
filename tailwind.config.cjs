/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: [
    './app/**/*.{js,ts,vue}',
    './index.html'
  ],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px'
      }
    },
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))'
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))'
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))'
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))'
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))'
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))'
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))'
        },
        // Material Design 3 additional tokens
        surface: 'hsl(var(--md-sys-color-surface))',
        'on-surface': 'hsl(var(--md-sys-color-on-surface))',
        'surface-variant': 'hsl(var(--md-sys-color-surface-variant))',
        'on-surface-variant': 'hsl(var(--md-sys-color-on-surface-variant))',
        'primary-container': 'hsl(var(--md-sys-color-primary-container))',
        'on-primary-container': 'hsl(var(--md-sys-color-on-primary-container))',
        'secondary-container': 'hsl(var(--md-sys-color-secondary-container))',
        'on-secondary-container': 'hsl(var(--md-sys-color-on-secondary-container))',
        'error-container': 'hsl(var(--md-sys-color-error-container))',
        'on-error-container': 'hsl(var(--md-sys-color-on-error-container))',
        outline: 'hsl(var(--md-sys-color-outline))',
        'outline-variant': 'hsl(var(--md-sys-color-outline-variant))',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)'
      },
      boxShadow: {
        'md-elevation-1': 'var(--md-elevation-1)',
        'md-elevation-2': 'var(--md-elevation-2)',
        'md-elevation-3': 'var(--md-elevation-3)',
        'md-elevation-4': 'var(--md-elevation-4)',
      },
      fontFamily: {
        sans: ['Roboto', 'system-ui', '-apple-system', 'sans-serif'],
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' }
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' }
        }
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out'
      }
    }
  },
  plugins: [require('tailwindcss-animate')]
}
