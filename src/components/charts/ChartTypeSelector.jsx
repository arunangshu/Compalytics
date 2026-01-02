import { motion } from 'framer-motion'
import { AreaChart, CandlestickChart } from 'lucide-react'
import { useAppStore } from '../../store/appStore'

const chartTypes = [
    { id: 'area', label: 'Area', icon: AreaChart },
    { id: 'candlestick', label: 'Candle', icon: CandlestickChart },
]

export default function ChartTypeSelector({ className = '', layoutId = 'chartType' }) {
    const { chartType, setChartType } = useAppStore()

    return (
        <div className={`flex items-center gap-1 p-1 bg-white/5 rounded-xl ${className}`}>
            {chartTypes.map(({ id, label, icon: Icon }) => (
                <button
                    key={id}
                    onClick={() => setChartType(id)}
                    className={`
            relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm
            transition-colors duration-200
            ${chartType === id
                            ? 'text-white'
                            : 'text-gray-400 hover:text-white hover:bg-white/5'
                        }
          `}
                >
                    {chartType === id && (
                        <motion.div
                            layoutId={`activeChartType-${layoutId}`}
                            className="absolute inset-0 bg-white/10 rounded-lg"
                            transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                        />
                    )}
                    <Icon className="w-4 h-4 relative z-10" />
                    <span className="relative z-10 hidden sm:inline">{label}</span>
                </button>
            ))}
        </div>
    )
}
