import { motion } from 'framer-motion'

/**
 * Button variants: primary, secondary, ghost, icon
 */
export default function Button({
    children,
    variant = 'primary',
    size = 'md',
    className = '',
    disabled = false,
    loading = false,
    icon,
    iconPosition = 'left',
    ...props
}) {
    const variants = {
        primary: `
      bg-gradient-to-r from-indigo-500 to-purple-600
      hover:from-indigo-600 hover:to-purple-700
      text-white shadow-glow-sm hover:shadow-glow
      border border-white/20
    `,
        secondary: `
      bg-white/10 hover:bg-white/15
      text-white border border-white/10 hover:border-white/20
    `,
        ghost: `
      bg-transparent hover:bg-white/5
      text-gray-300 hover:text-white
      border border-transparent
    `,
        danger: `
      bg-red-500/20 hover:bg-red-500/30
      text-red-400 border border-red-500/30
    `,
        success: `
      bg-green-500/20 hover:bg-green-500/30
      text-green-400 border border-green-500/30
    `,
    }

    const sizes = {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-4 py-2 text-sm',
        lg: 'px-6 py-3 text-base',
        icon: 'p-2',
    }

    return (
        <motion.button
            whileHover={{ scale: disabled ? 1 : 1.02 }}
            whileTap={{ scale: disabled ? 1 : 0.98 }}
            className={`
        rounded-xl font-medium
        transition-all duration-200
        flex items-center justify-center gap-2
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]}
        ${sizes[size]}
        ${className}
      `}
            disabled={disabled || loading}
            {...props}
        >
            {loading ? (
                <LoadingSpinner />
            ) : (
                <>
                    {icon && iconPosition === 'left' && icon}
                    {children}
                    {icon && iconPosition === 'right' && icon}
                </>
            )}
        </motion.button>
    )
}

function LoadingSpinner() {
    return (
        <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
        >
            <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
            />
            <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
        </svg>
    )
}

/**
 * Icon Button variant
 */
export function IconButton({ icon, className = '', ...props }) {
    return (
        <Button
            variant="ghost"
            size="icon"
            className={`rounded-lg ${className}`}
            {...props}
        >
            {icon}
        </Button>
    )
}

/**
 * Button Group for related actions
 */
export function ButtonGroup({ children, className = '' }) {
    return (
        <div className={`flex items-center gap-1 p-1 bg-white/5 rounded-xl ${className}`}>
            {children}
        </div>
    )
}

/**
 * Toggle Button for timeframes, chart types, etc.
 */
export function ToggleButton({
    children,
    active = false,
    className = '',
    ...props
}) {
    return (
        <button
            className={`
        px-3 py-1.5 rounded-lg text-sm font-medium
        transition-all duration-200
        ${active
                    ? 'bg-white/10 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }
        ${className}
      `}
            {...props}
        >
            {children}
        </button>
    )
}
