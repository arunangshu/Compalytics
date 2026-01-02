import { motion } from 'framer-motion'

/**
 * Reusable GlassCard component with glassmorphism styling
 */
export default function GlassCard({
    children,
    className = '',
    hover = true,
    padding = 'p-6',
    onClick,
    ...props
}) {
    const baseClasses = `
    rounded-2xl ${padding}
    bg-white/5 dark:bg-white/5 light:bg-white/70
    backdrop-blur-xl
    border border-white/10 dark:border-white/10 light:border-black/5
    shadow-glass
  `

    const hoverClasses = hover ? `
    transition-all duration-300
    hover:border-white/20 dark:hover:border-white/20 light:hover:border-black/10
    hover:shadow-glass-sm
    hover:-translate-y-0.5
  ` : ''

    const clickClasses = onClick ? 'cursor-pointer' : ''

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`${baseClasses} ${hoverClasses} ${clickClasses} ${className}`}
            onClick={onClick}
            {...props}
        >
            {children}
        </motion.div>
    )
}

/**
 * GlassCard variants for different use cases
 */
export function GlassCardCompact({ children, className = '', ...props }) {
    return (
        <GlassCard padding="p-4" className={className} {...props}>
            {children}
        </GlassCard>
    )
}

export function GlassCardFlat({ children, className = '', ...props }) {
    return (
        <div className={`
      rounded-xl p-4
      bg-white/5 dark:bg-white/5 light:bg-white/50
      border border-white/10 dark:border-white/10 light:border-black/5
      ${className}
    `} {...props}>
            {children}
        </div>
    )
}
