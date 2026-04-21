import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        page:             '#F8F9FC',
        card:             '#FFFFFF',
        'card-hover':     '#F1F3F9',
        primary:          '#E04545',
        'primary-hover':  '#C73A3A',
        active:           '#FEF2F2',
        heading:          '#1F2937',
        body:             '#6B7280',
        'border-default': '#E5E7EB',
        'border-muted':   '#D1D5DB',
        success:          '#10B981',
        warning:          '#F59E0B',
        error:            '#EF4444',
      },
      borderRadius: {
        sm:      '4px',
        DEFAULT: '8px',
        lg:      '12px',
        pill:    '999px',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        xs:    '0 1px 1px rgba(17,24,39,.04)',
        sm:    '0 1px 2px rgba(17,24,39,.05), 0 1px 3px rgba(17,24,39,.06)',
        md:    '0 4px 8px rgba(17,24,39,.06), 0 2px 4px rgba(17,24,39,.04)',
        lg:    '0 12px 24px rgba(17,24,39,.08), 0 4px 8px rgba(17,24,39,.04)',
        focus: '0 0 0 3px rgba(224,69,69,.18)',
      },
      height: {
        navbar: '64px',
      },
      width: {
        sidebar:   '280px',
        'ai-panel': '320px',
      },
    },
  },
  plugins: [],
}

export default config
