import { useMemo } from 'react'
import { TrendingUp, TrendingDown, Activity, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react'
import { formatCurrency, formatPercent } from '../../utils/formatters'

/**
 * Calculate analytics from chart data
 */
function calculateAnalytics(data, currency) {
    if (!data || data.length < 2) return null

    const startPrice = data[0]?.close || data[0]?.value || 0
    const endPrice = data[data.length - 1]?.close || data[data.length - 1]?.value || 0

    const prices = data.map(d => d.close || d.value || d.high || 0).filter(p => p > 0)
    const highestPrice = Math.max(...prices)
    const lowestPrice = Math.min(...prices)

    const priceChange = endPrice - startPrice
    const percentChange = startPrice > 0 ? ((endPrice - startPrice) / startPrice) * 100 : 0

    // Calculate volatility (standard deviation of daily returns)
    const returns = []
    for (let i = 1; i < prices.length; i++) {
        if (prices[i - 1] > 0) {
            returns.push((prices[i] - prices[i - 1]) / prices[i - 1])
        }
    }
    const avgReturn = returns.reduce((a, b) => a + b, 0) / returns.length || 0
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length || 0
    const volatility = Math.sqrt(variance) * 100 // As percentage

    // Calculate average price
    const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length

    // Drawdown from high
    const drawdown = highestPrice > 0 ? ((highestPrice - endPrice) / highestPrice) * 100 : 0

    // Calculate if trend is up, down, or sideways
    const trend = percentChange > 2 ? 'up' : percentChange < -2 ? 'down' : 'sideways'

    return {
        startPrice,
        endPrice,
        priceChange,
        percentChange,
        highestPrice,
        lowestPrice,
        avgPrice,
        volatility,
        drawdown,
        trend,
        dataPoints: data.length,
    }
}

export default function ChartAnalytics({
    data = [],
    currency = 'USD',
    timeframe = '1M',
    className = '',
    compact = false,
}) {
    const analytics = useMemo(() => calculateAnalytics(data, currency), [data, currency])

    if (!analytics) return null

    const isPositive = analytics.percentChange >= 0
    const TrendIcon = isPositive ? TrendingUp : TrendingDown
    const trendColor = isPositive ? 'text-green-400' : 'text-red-400'
    const trendBgColor = isPositive ? 'bg-green-500/10' : 'bg-red-500/10'

    if (compact) {
        return (
            <div className={`flex flex-wrap items-center gap-4 ${className}`}>
                {/* Change */}
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${trendBgColor}`}>
                    <TrendIcon className={`w-4 h-4 ${trendColor}`} />
                    <span className={`font-semibold ${trendColor}`}>
                        {formatPercent(analytics.percentChange)}
                    </span>
                </div>

                {/* High/Low */}
                <div className="flex items-center gap-3 text-sm">
                    <span className="text-gray-400">
                        H: <span className="text-white">{formatCurrency(analytics.highestPrice, currency)}</span>
                    </span>
                    <span className="text-gray-400">
                        L: <span className="text-white">{formatCurrency(analytics.lowestPrice, currency)}</span>
                    </span>
                </div>

                {/* Volatility */}
                <div className="flex items-center gap-1.5 text-sm text-gray-400">
                    <Activity className="w-3.5 h-3.5" />
                    <span>{analytics.volatility.toFixed(2)}% vol</span>
                </div>
            </div>
        )
    }

    return (
        <div className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 ${className}`}>
            {/* Period Change */}
            <div className={`p-3 rounded-xl ${trendBgColor} border border-white/5`}>
                <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
                    {isPositive ? (
                        <ArrowUpRight className="w-3.5 h-3.5 text-green-400" />
                    ) : (
                        <ArrowDownRight className="w-3.5 h-3.5 text-red-400" />
                    )}
                    <span>Change</span>
                </div>
                <p className={`text-lg font-bold ${trendColor}`}>
                    {formatPercent(analytics.percentChange)}
                </p>
                <p className={`text-xs ${trendColor} opacity-75`}>
                    {isPositive ? '+' : ''}{formatCurrency(analytics.priceChange, currency)}
                </p>
            </div>

            {/* Period High */}
            <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                <p className="text-xs text-gray-400 mb-1">Period High</p>
                <p className="text-lg font-semibold text-white">
                    {formatCurrency(analytics.highestPrice, currency)}
                </p>
                <p className="text-xs text-gray-500">
                    {analytics.drawdown > 0 && `-${analytics.drawdown.toFixed(1)}% from high`}
                </p>
            </div>

            {/* Period Low */}
            <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                <p className="text-xs text-gray-400 mb-1">Period Low</p>
                <p className="text-lg font-semibold text-white">
                    {formatCurrency(analytics.lowestPrice, currency)}
                </p>
                <p className="text-xs text-gray-500">
                    {analytics.lowestPrice > 0 && 
                        `+${(((analytics.endPrice - analytics.lowestPrice) / analytics.lowestPrice) * 100).toFixed(1)}% from low`
                    }
                </p>
            </div>

            {/* Average */}
            <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                <p className="text-xs text-gray-400 mb-1">Average</p>
                <p className="text-lg font-semibold text-white">
                    {formatCurrency(analytics.avgPrice, currency)}
                </p>
                <p className="text-xs text-gray-500">
                    {analytics.endPrice >= analytics.avgPrice ? 'Above' : 'Below'} avg
                </p>
            </div>

            {/* Volatility */}
            <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
                    <Activity className="w-3.5 h-3.5" />
                    <span>Volatility</span>
                </div>
                <p className="text-lg font-semibold text-white">
                    {analytics.volatility.toFixed(2)}%
                </p>
                <p className="text-xs text-gray-500">
                    {analytics.volatility < 1 ? 'Low' : analytics.volatility < 3 ? 'Medium' : 'High'}
                </p>
            </div>

            {/* Range */}
            <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                <p className="text-xs text-gray-400 mb-1">Price Range</p>
                <p className="text-lg font-semibold text-white">
                    {formatCurrency(analytics.highestPrice - analytics.lowestPrice, currency)}
                </p>
                <p className="text-xs text-gray-500">
                    {((analytics.highestPrice - analytics.lowestPrice) / analytics.lowestPrice * 100).toFixed(1)}% spread
                </p>
            </div>
        </div>
    )
}
