import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Building2, Bitcoin, Gem, PieChart, Wallet, Banknote } from 'lucide-react'
import { formatCurrency, formatPercent, getChangeColor } from '../../utils/formatters'
import { useAppStore } from '../../store/appStore'
import { CATEGORY_INFO, ASSET_CATEGORIES } from '../../utils/constants'

// Map category icon names to actual components
const iconMap = {
    TrendingUp,
    Building2,
    Bitcoin,
    Gem,
    PieChart,
    Wallet,
    Banknote,
}

export default function AssetCard({
    symbol,
    name,
    price,
    change,
    changePercent,
    currency: assetCurrency,
    category,
    image,
    onClick,
    className = '',
}) {
    const navigate = useNavigate()
    const { currency } = useAppStore()

    const isPositive = changePercent >= 0
    const displayCurrency = assetCurrency || (category?.includes('indian') || category?.includes('mutual') ? 'INR' : currency)
    const categoryInfo = CATEGORY_INFO[category]

    const handleClick = () => {
        if (onClick) {
            onClick()
        } else {
            navigate(`/asset/${category}/${encodeURIComponent(symbol)}`)
        }
    }

    return (
        <motion.div
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleClick}
            className={`
        glass-card p-4 cursor-pointer
        transition-all duration-200
        ${className}
      `}
        >
            <div className="flex items-center gap-3">
                {/* Icon/Image */}
                {image ? (
                    // Check if image is a URL (starts with http/https or /) or emoji
                    /^(https?:\/\/|\/|data:)/.test(image) ? (
                        <img
                            src={image}
                            alt={name}
                            className="w-10 h-10 rounded-full object-cover bg-white/10"
                            onError={(e) => {
                                e.target.style.display = 'none'
                                e.target.nextSibling.style.display = 'flex'
                            }}
                        />
                    ) : (
                        // It's an emoji (like a flag or commodity icon)
                        <div
                            className="w-10 h-10 rounded-full flex items-center justify-center text-2xl"
                            style={{ backgroundColor: categoryInfo?.color + '20' || 'rgba(99, 102, 241, 0.2)' }}
                        >
                            {image}
                        </div>
                    )
                ) : (
                    <div
                        className="w-10 h-10 rounded-full flex items-center justify-center font-semibold text-white"
                        style={{ backgroundColor: categoryInfo?.color + '30' || 'rgba(99, 102, 241, 0.3)' }}
                    >
                        {(() => {
                            // Show category icon if available
                            const IconComponent = categoryInfo?.icon ? iconMap[categoryInfo.icon] : null
                            if (IconComponent) {
                                return <IconComponent className="w-5 h-5" style={{ color: categoryInfo.color }} />
                            }
                            return symbol?.charAt(0)
                        })()}
                    </div>
                )}
                {/* Fallback icon (hidden by default, shown on image error) */}
                <div
                    className="w-10 h-10 rounded-full items-center justify-center font-semibold text-white hidden"
                    style={{ backgroundColor: categoryInfo?.color + '30' || 'rgba(99, 102, 241, 0.3)' }}
                >
                    {symbol?.charAt(0)}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <span className="font-semibold text-white truncate">
                            {symbol}
                        </span>
                        {category && (
                            <span
                                className="px-1.5 py-0.5 text-[10px] rounded-full hidden sm:inline-block"
                                style={{
                                    backgroundColor: categoryInfo?.color + '20',
                                    color: categoryInfo?.color,
                                }}
                            >
                                {categoryInfo?.name?.split(' ')[0]}
                            </span>
                        )}
                    </div>
                    <p className="text-sm text-gray-400 truncate">
                        {name}
                    </p>
                </div>

                {/* Price */}
                <div className="text-right">
                    <p className="font-semibold text-white">
                        {formatCurrency(price, displayCurrency)}
                    </p>
                    <div className={`flex items-center justify-end gap-1 text-sm ${getChangeColor(changePercent)}`}>
                        {isPositive ? (
                            <TrendingUp className="w-3 h-3" />
                        ) : (
                            <TrendingDown className="w-3 h-3" />
                        )}
                        <span>{formatPercent(changePercent)}</span>
                    </div>
                </div>
            </div>
        </motion.div>
    )
}

/**
 * Compact version for lists
 */
export function AssetCardCompact({
    symbol,
    name,
    price,
    changePercent,
    currency: assetCurrency,
    category,
    image,
    onClick,
    className = '',
}) {
    const { currency } = useAppStore()
    const isPositive = changePercent >= 0
    const displayCurrency = assetCurrency || currency
    const categoryInfo = CATEGORY_INFO[category]

    // Check if image is emoji or URL
    const isEmoji = image && !image.startsWith('http') && !image.startsWith('/') && !image.startsWith('data:')

    return (
        <motion.div
            whileHover={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
            onClick={onClick}
            className={`
        flex items-center gap-3 p-3 rounded-xl cursor-pointer
        transition-colors duration-200
        ${className}
      `}
        >
            {image ? (
                isEmoji ? (
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-lg"
                        style={{ backgroundColor: categoryInfo?.color + '20' || 'rgba(99, 102, 241, 0.2)' }}>
                        {image}
                    </div>
                ) : (
                    <img src={image} alt={name} className="w-8 h-8 rounded-full object-cover bg-white/10" 
                        onError={(e) => { e.target.style.display = 'none' }} />
                )
            ) : (
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-sm font-medium text-white"
                    style={{ backgroundColor: categoryInfo?.color + '30' || 'rgba(99, 102, 241, 0.3)' }}>
                    {(() => {
                        const IconComponent = categoryInfo?.icon ? iconMap[categoryInfo.icon] : null
                        if (IconComponent) {
                            return <IconComponent className="w-4 h-4" style={{ color: categoryInfo.color }} />
                        }
                        return symbol?.charAt(0)
                    })()}
                </div>
            )}

            <div className="flex-1 min-w-0">
                <span className="font-medium text-white text-sm">{symbol}</span>
                <p className="text-xs text-gray-500 truncate">{name}</p>
            </div>

            <div className="text-right">
                <p className="text-sm font-medium text-white">
                    {formatCurrency(price, displayCurrency)}
                </p>
                <p className={`text-xs ${getChangeColor(changePercent)}`}>
                    {formatPercent(changePercent)}
                </p>
            </div>
        </motion.div>
    )
}
