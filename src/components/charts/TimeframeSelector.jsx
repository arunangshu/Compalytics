import { motion } from 'framer-motion'
import { TIMEFRAMES } from '../../utils/constants'
import { useAppStore } from '../../store/appStore'

export default function TimeframeSelector({ className = '', layoutId = 'timeframe' }) {
    const { timeframe, setTimeframe } = useAppStore()

    return (
        <div className={`flex items-center gap-1 p-1 bg-white/5 rounded-xl ${className}`}>
            {Object.entries(TIMEFRAMES).map(([key, config]) => (
                <button
                    key={key}
                    onClick={() => setTimeframe(key)}
                    className={`
            relative px-3 py-1.5 rounded-lg text-sm font-medium
            transition-colors duration-200
            ${timeframe === key
                            ? 'text-white'
                            : 'text-gray-400 hover:text-white hover:bg-white/5'
                        }
          `}
                >
                    {timeframe === key && (
                        <motion.div
                            layoutId={`activeTimeframe-${layoutId}`}
                            className="absolute inset-0 bg-white/10 rounded-lg"
                            transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                        />
                    )}
                    <span className="relative z-10">{config.label}</span>
                </button>
            ))}
        </div>
    )
}

/**
 * Compact timeframe selector
 */
export function TimeframeSelectorCompact({
    value,
    onChange,
    options = ['1D', '7D', '1M', '1Y'],
    className = ''
}) {
    return (
        <div className={`flex items-center gap-1 ${className}`}>
            {options.map((key) => (
                <button
                    key={key}
                    onClick={() => onChange(key)}
                    className={`
            px-2 py-1 rounded text-xs font-medium
            transition-colors duration-200
            ${value === key
                            ? 'bg-white/10 text-white'
                            : 'text-gray-500 hover:text-gray-300'
                        }
          `}
                >
                    {TIMEFRAMES[key]?.label || key}
                </button>
            ))}
        </div>
    )
}
