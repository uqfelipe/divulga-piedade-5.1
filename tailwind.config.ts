
import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '1rem',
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
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				},
				divulga: {
					light: 'hsl(var(--divulga-light))',
					DEFAULT: 'hsl(var(--divulga-cyan))',
					dark: 'hsl(var(--divulga-blue))',
					cyan: 'hsl(var(--divulga-cyan))',
					blue: 'hsl(var(--divulga-blue))'
				},
			divulgaCaratinga: {
					bg: 'hsl(var(--divulga-bg))',
					card: 'hsl(var(--divulga-card))',
					text: {
						primary: 'hsl(var(--divulga-text-primary))',
						secondary: 'hsl(var(--divulga-text-secondary))',
						muted: 'hsl(var(--divulga-text-muted))',
					},
					star: 'hsl(var(--divulga-star))',
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			fontFamily: {
				sans: ['Inter', 'sans-serif'],
				playfair: ['Playfair Display', 'serif'],
			},
			keyframes: {
				'accordion-down': {
					from: { height: '0' },
					to: { height: 'var(--radix-accordion-content-height)' }
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: '0' }
				},
				'fade-in': {
					'0%': { opacity: '0' },
					'100%': { opacity: '1' }
				},
				'fade-up': {
					'0%': { opacity: '0', transform: 'translateY(10px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' }
				},
				'scale-in': {
					'0%': { opacity: '0', transform: 'scale(0.95)' },
					'100%': { opacity: '1', transform: 'scale(1)' }
				},
				'glow-pulse': {
					'0%, 100%': { 
						boxShadow: '0 0 20px hsl(var(--primary) / 0.5), 0 0 40px hsl(var(--primary) / 0.3)',
						transform: 'scale(1)'
					},
					'50%': { 
						boxShadow: '0 0 30px hsl(var(--primary) / 0.8), 0 0 60px hsl(var(--primary) / 0.5)',
						transform: 'scale(1.02)'
					}
				},
				'ripple': {
					'0%': { 
						transform: 'scale(0.8)',
						opacity: '1'
					},
					'100%': { 
						transform: 'scale(2.5)',
						opacity: '0'
					}
				},
				'particle-burst': {
					'0%': { 
						transform: 'translate(0, 0) scale(1)',
						opacity: '1'
					},
					'100%': { 
						transform: 'translate(var(--tx), var(--ty)) scale(0)',
						opacity: '0'
					}
				},
				'float-up': {
					'0%': { 
						transform: 'translateY(0) scale(1)',
						opacity: '1'
					},
					'100%': { 
						transform: 'translateY(-100px) scale(1.2)',
						opacity: '0'
					}
				},
				'shake': {
					'0%, 100%': { transform: 'translateX(0)' },
					'25%': { transform: 'translateX(-4px)' },
					'75%': { transform: 'translateX(4px)' }
				},
				'neon-border': {
					'0%, 100%': { 
						borderColor: 'hsl(var(--primary))',
						boxShadow: '0 0 10px hsl(var(--primary) / 0.5)'
					},
					'50%': { 
						borderColor: 'hsl(var(--primary) / 0.5)',
						boxShadow: '0 0 20px hsl(var(--primary) / 0.8)'
					}
				},
				'grid-flow': {
					'0%': { backgroundPosition: '0% 0%' },
					'100%': { backgroundPosition: '100% 100%' }
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'fade-in': 'fade-in 0.3s ease-out',
				'fade-up': 'fade-up 0.4s ease-out',
				'scale-in': 'scale-in 0.3s ease-out',
				'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
				'ripple': 'ripple 0.6s ease-out',
				'particle-burst': 'particle-burst 0.8s ease-out forwards',
				'float-up': 'float-up 1s ease-out forwards',
				'shake': 'shake 0.3s ease-in-out',
				'neon-border': 'neon-border 2s ease-in-out infinite',
				'grid-flow': 'grid-flow 20s linear infinite'
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;