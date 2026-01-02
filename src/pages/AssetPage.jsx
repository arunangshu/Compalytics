import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
    ArrowLeft, TrendingUp, TrendingDown, Star,
    Share2, ExternalLink, IndianRupee, DollarSign,
    BarChart3, Newspaper, Scale
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import GlassCard from '../components/ui/GlassCard'
import Button from '../components/ui/Button'
import PriceChart from '../components/charts/PriceChart'
import TimeframeSelector from '../components/charts/TimeframeSelector'
import ChartTypeSelector from '../components/charts/ChartTypeSelector'
import ChartAnalytics from '../components/charts/ChartAnalytics'
import NewsFeed from '../components/news/NewsFeed'
import { SkeletonChart } from '../components/ui/Skeleton'
import dataService from '../services/dataService'
import { CATEGORY_INFO, ASSET_CATEGORIES } from '../utils/constants'
import { formatCurrency, formatPercent, formatLargeNumber, getChangeColor } from '../utils/formatters'
import { useAppStore } from '../store/appStore'

export default function AssetPage() {
    const { categoryId, symbol } = useParams()
    const navigate = useNavigate()
    const { currency, timeframe, chartType } = useAppStore()
    const [activeTab, setActiveTab] = useState('chart') // 'chart', 'news', 'compare'

    const decodedSymbol = decodeURIComponent(symbol)
    const categoryInfo = CATEGORY_INFO[categoryId]

    // Determine display currency
    const isUsdAsset = categoryId === ASSET_CATEGORIES.US_STOCKS ||
        categoryId === ASSET_CATEGORIES.CRYPTO ||
        categoryId === ASSET_CATEGORIES.COMMODITIES
    const displayCurrency = isUsdAsset ? currency : 'INR'

    // Fetch quote
    const { data: quote, isLoading: quoteLoading, error: quoteError } = useQuery({
        queryKey: ['quote', decodedSymbol, categoryId],
        queryFn: () => dataService.getQuote(decodedSymbol, categoryId),
        refetchInterval: 30000,
    })

    // Fetch history
    const { data: historyData, isLoading: historyLoading, isFetching: historyFetching } = useQuery({
        queryKey: ['history', decodedSymbol, timeframe, categoryId],
        queryFn: () => dataService.getHistory(decodedSymbol, timeframe, categoryId),
        refetchInterval: 60000,
        placeholderData: (previousData) => previousData, // Keep previous data while fetching
    })

    // Fetch news
    const { data: newsData, isLoading: newsLoading } = useQuery({
        queryKey: ['news', decodedSymbol, categoryId],
        queryFn: () => dataService.getNews(decodedSymbol, categoryId),
        enabled: activeTab === 'news',
    })

    // Convert to INR if needed - pass timeframe for accurate intraday conversion
    const { data: convertedHistory } = useQuery({
        queryKey: ['convertedHistory', decodedSymbol, timeframe, currency],
        queryFn: () => dataService.convertHistoryToInr(historyData, timeframe),
        enabled: isUsdAsset && currency === 'INR' && !!historyData,
    })

    const chartData = (isUsdAsset && currency === 'INR' && convertedHistory)
        ? convertedHistory.data
        : historyData?.data || []

    // Calculate display price
    const { data: usdInrRate } = useQuery({
        queryKey: ['usdInrRate'],
        queryFn: () => dataService.getUsdInrRate(),
    })

    const displayPrice = quote?.price
        ? (isUsdAsset && currency === 'INR' ? quote.price * (usdInrRate || 83.5) : quote.price)
        : null

    const isPositive = (quote?.changePercent || 0) >= 0

    if (quoteError) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <GlassCard className="text-center p-8 max-w-lg">
                    <p className="text-red-400 mb-2 text-lg font-semibold">Error loading asset</p>
                    <p className="text-sm text-gray-400 mb-3">{quoteError.message}</p>
                    <div className="text-xs text-gray-500 bg-gray-800/50 rounded p-3 mb-4 text-left font-mono">
                        <p><span className="text-gray-400">Symbol:</span> {decodedSymbol}</p>
                        <p><span className="text-gray-400">Category:</span> {categoryId || 'unknown'}</p>
                        <p><span className="text-gray-400">Error Type:</span> {quoteError.name || 'Error'}</p>
                        {quoteError.stack && (
                            <details className="mt-2">
                                <summary className="cursor-pointer text-gray-400 hover:text-gray-300">Stack trace</summary>
                                <pre className="mt-1 text-xs overflow-auto max-h-32 text-red-300/70">
                                    {quoteError.stack}
                                </pre>
                            </details>
                        )}
                    </div>
                    <Button
                        variant="secondary"
                        className="mt-2"
                        onClick={() => navigate(-1)}
                    >
                        Go Back
                    </Button>
                </GlassCard>
            </div>
        )
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <section>
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4"
                >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                </button>

                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                    {/* Asset Info */}
                    <div className="flex items-start gap-4">
                        {quote?.image ? (
                            // Check if image is a URL or emoji using regex
                            /^(https?:\/\/|\/|data:)/.test(quote.image) ? (
                                <img
                                    src={quote.image}
                                    alt={quote.name}
                                    className="w-16 h-16 rounded-2xl bg-white/10 object-contain p-2"
                                    onError={(e) => {
                                        e.target.style.display = 'none'
                                    }}
                                />
                            ) : (
                                // Emoji (flag or commodity icon)
                                <div
                                    className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl"
                                    style={{ backgroundColor: categoryInfo?.color + '20' }}
                                >
                                    {quote.image}
                                </div>
                            )
                        ) : (
                            <div
                                className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white"
                                style={{ backgroundColor: categoryInfo?.color + '30' }}
                            >
                                {decodedSymbol.charAt(0)}
                            </div>
                        )}
                        <div>
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-2xl font-bold text-white">
                                    {quote?.symbol || decodedSymbol}
                                </h1>
                                {categoryInfo && (
                                    <span
                                        className="px-2 py-1 text-xs rounded-lg"
                                        style={{
                                            backgroundColor: categoryInfo.color + '20',
                                            color: categoryInfo.color,
                                        }}
                                    >
                                        {categoryInfo.name}
                                    </span>
                                )}
                            </div>
                            <p className="text-gray-400 mt-1">
                                {quote?.name || 'Loading...'}
                            </p>
                        </div>
                    </div>

                    {/* Price */}
                    <div className="text-left lg:text-right">
                        {quoteLoading ? (
                            <div className="animate-pulse">
                                <div className="h-10 w-40 bg-white/5 rounded-lg mb-2" />
                                <div className="h-6 w-24 bg-white/5 rounded-lg" />
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center gap-2 lg:justify-end">
                                    <span className="text-3xl font-bold text-white">
                                        {formatCurrency(displayPrice, displayCurrency)}
                                    </span>
                                    {isUsdAsset && (
                                        <span className="text-xs text-gray-500 flex items-center gap-1">
                                            {currency === 'INR' ? (
                                                <IndianRupee className="w-3 h-3" />
                                            ) : (
                                                <DollarSign className="w-3 h-3" />
                                            )}
                                        </span>
                                    )}
                                </div>
                                <div className={`flex items-center gap-2 lg:justify-end mt-1 ${getChangeColor(quote?.changePercent)}`}>
                                    {isPositive ? (
                                        <TrendingUp className="w-5 h-5" />
                                    ) : (
                                        <TrendingDown className="w-5 h-5" />
                                    )}
                                    <span className="text-lg font-medium">
                                        {formatPercent(quote?.changePercent)}
                                    </span>
                                    <span className="text-sm opacity-75">
                                        ({formatCurrency(quote?.change || 0, displayCurrency)})
                                    </span>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </section>

            {/* Stats */}
            {quote && (
                <section>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {quote.dayHigh && (
                            <GlassCard className="p-4">
                                <p className="text-xs text-gray-500 uppercase">Day High</p>
                                <p className="text-lg font-semibold text-white mt-1">
                                    {formatCurrency(
                                        isUsdAsset && currency === 'INR' ? quote.dayHigh * (usdInrRate || 83.5) : quote.dayHigh,
                                        displayCurrency
                                    )}
                                </p>
                            </GlassCard>
                        )}
                        {quote.dayLow && (
                            <GlassCard className="p-4">
                                <p className="text-xs text-gray-500 uppercase">Day Low</p>
                                <p className="text-lg font-semibold text-white mt-1">
                                    {formatCurrency(
                                        isUsdAsset && currency === 'INR' ? quote.dayLow * (usdInrRate || 83.5) : quote.dayLow,
                                        displayCurrency
                                    )}
                                </p>
                            </GlassCard>
                        )}
                        {quote.volume && (
                            <GlassCard className="p-4">
                                <p className="text-xs text-gray-500 uppercase">Volume</p>
                                <p className="text-lg font-semibold text-white mt-1">
                                    {formatLargeNumber(quote.volume)}
                                </p>
                            </GlassCard>
                        )}
                        {quote.marketCap && (
                            <GlassCard className="p-4">
                                <p className="text-xs text-gray-500 uppercase">Market Cap</p>
                                <p className="text-lg font-semibold text-white mt-1">
                                    {formatLargeNumber(quote.marketCap)}
                                </p>
                            </GlassCard>
                        )}
                    </div>
                </section>
            )}

            {/* Tabs */}
            <section>
                <div className="flex items-center gap-4 border-b border-white/10 pb-px">
                    {[
                        { id: 'chart', label: 'Chart', icon: BarChart3 },
                        { id: 'news', label: 'News', icon: Newspaper },
                        { id: 'compare', label: 'Compare', icon: Scale },
                    ].map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            onClick={() => setActiveTab(id)}
                            className={`
                relative flex items-center gap-2 px-4 py-3 text-sm font-medium
                transition-colors duration-200
                ${activeTab === id ? 'text-white' : 'text-gray-400 hover:text-gray-300'}
              `}
                        >
                            <Icon className="w-4 h-4" />
                            {label}
                            {activeTab === id && (
                                <motion.div
                                    layoutId="activeAssetTab"
                                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500"
                                />
                            )}
                        </button>
                    ))}
                </div>
            </section>

            {/* Tab Content */}
            <section>
                {activeTab === 'chart' && (
                    <GlassCard>
                        {/* Chart Controls */}
                        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                            <TimeframeSelector layoutId="asset" />
                            <div className="flex items-center gap-3">
                                {historyFetching && (
                                    <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                                )}
                                <ChartTypeSelector layoutId="asset" />
                            </div>
                        </div>

                        {/* Chart Container - Fixed Height */}
                        <div className="relative h-[400px]">
                            {historyLoading && !chartData.length ? (
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="text-center">
                                        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                                        <p className="text-sm text-gray-500">Loading chart...</p>
                                    </div>
                                </div>
                            ) : (
                                <div className={historyFetching ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
                                    <PriceChart
                                        data={chartData}
                                        type={chartType}
                                        height={400}
                                        showVolume={chartType === 'candlestick'}
                                        currency={displayCurrency}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Chart Analytics */}
                        {chartData.length > 0 && (
                            <ChartAnalytics
                                data={chartData}
                                currency={displayCurrency}
                                timeframe={timeframe}
                                className="mt-6"
                            />
                        )}
                    </GlassCard>
                )}

                {activeTab === 'news' && (
                    <NewsFeed
                        news={newsData}
                        loading={newsLoading}
                    />
                )}

                {activeTab === 'compare' && (
                    <GlassCard className="text-center p-8">
                        <Scale className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-white mb-2">
                            Compare {quote?.symbol || decodedSymbol}
                        </h3>
                        <p className="text-gray-400 mb-4">
                            See the price of this asset relative to another asset
                        </p>
                        <Button
                            onClick={() => navigate(`/compare?assetA=${encodeURIComponent(decodedSymbol)}&categoryA=${categoryId}`)}
                            className="mx-auto"
                        >
                            Open Compare
                        </Button>
                    </GlassCard>
                )}
            </section>
        </div>
    )
}
