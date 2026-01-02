import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
    ArrowRightLeft, Search, X, ChevronDown,
    TrendingUp, ArrowRight
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import GlassCard from '../components/ui/GlassCard'
import Button from '../components/ui/Button'
import PriceChart from '../components/charts/PriceChart'
import TimeframeSelector from '../components/charts/TimeframeSelector'
import ChartTypeSelector from '../components/charts/ChartTypeSelector'
import ChartAnalytics from '../components/charts/ChartAnalytics'
import dataService, { getAssetImage } from '../services/dataService'
import { CATEGORY_INFO, POPULAR_ASSETS, ASSET_CATEGORIES } from '../utils/constants'
import { formatCurrency } from '../utils/formatters'
import { useAppStore } from '../store/appStore'

// Helper component for displaying asset icon
function AssetIcon({ symbol, category, image, size = 40, className = '' }) {
    const iconImage = image || getAssetImage(symbol, category)
    const categoryInfo = CATEGORY_INFO[category]
    const sizeStyle = { width: size, height: size }
    
    if (iconImage) {
        // Check if it's a URL or an emoji
        if (/^(https?:\/\/|\/|data:)/.test(iconImage)) {
            return (
                <>
                    <img
                        src={iconImage}
                        alt={symbol}
                        className={`rounded-lg object-cover bg-white/10 ${className}`}
                        style={sizeStyle}
                        onError={(e) => {
                            e.target.style.display = 'none'
                            if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex'
                        }}
                    />
                    <div
                        className={`rounded-lg items-center justify-center text-white font-semibold hidden ${className}`}
                        style={{ ...sizeStyle, backgroundColor: categoryInfo?.color + '30' }}
                    >
                        {symbol?.charAt(0)}
                    </div>
                </>
            )
        } else {
            // It's an emoji
            return (
                <div
                    className={`rounded-lg flex items-center justify-center text-xl ${className}`}
                    style={{ ...sizeStyle, backgroundColor: categoryInfo?.color + '20' }}
                >
                    {iconImage}
                </div>
            )
        }
    }
    
    // Fallback to first letter
    return (
        <div
            className={`rounded-lg flex items-center justify-center text-white font-semibold ${className}`}
            style={{ ...sizeStyle, backgroundColor: categoryInfo?.color + '30' }}
        >
            {symbol?.charAt(0)}
        </div>
    )
}

// Check if an asset category is USD-based
const isUsdCategory = (category) => [
    ASSET_CATEGORIES.US_STOCKS,
    ASSET_CATEGORIES.CRYPTO,
    ASSET_CATEGORIES.COMMODITIES,
    ASSET_CATEGORIES.ETFS,
].includes(category)

export default function ComparePage() {
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const { timeframe, setCompareAssetA, setCompareAssetB, compareAssetA, compareAssetB, chartType } = useAppStore()

    // Asset selection state
    const [selectingFor, setSelectingFor] = useState(null) // 'A' or 'B'
    const [searchQuery, setSearchQuery] = useState('')
    const [searchResults, setSearchResults] = useState([])
    const [searching, setSearching] = useState(false)

    // Initialize from URL params
    useEffect(() => {
        const assetASymbol = searchParams.get('assetA')
        const categoryA = searchParams.get('categoryA')

        if (assetASymbol && categoryA && !compareAssetA) {
            setCompareAssetA({ symbol: assetASymbol, category: categoryA })
        }
    }, [searchParams])

    // Fetch USD/INR rate for displaying prices in INR
    const { data: usdInrRate = 90.0 } = useQuery({
        queryKey: ['usdInrRate'],
        queryFn: () => dataService.getUsdInrRate(),
        staleTime: 5 * 60 * 1000,
    })

    // Search handler
    useEffect(() => {
        if (!searchQuery || searchQuery.length < 2) {
            setSearchResults([])
            return
        }

        const timeoutId = setTimeout(async () => {
            setSearching(true)
            try {
                const results = await dataService.searchAll(searchQuery)
                setSearchResults(results)
            } catch (error) {
                console.error('Search error:', error)
            } finally {
                setSearching(false)
            }
        }, 300)

        return () => clearTimeout(timeoutId)
    }, [searchQuery])

    // Fetch comparison data
    const { data: comparisonData, isLoading: comparisonLoading, isFetching: comparisonFetching, error: comparisonError } = useQuery({
        queryKey: ['compare', compareAssetA?.symbol, compareAssetB?.symbol, timeframe],
        queryFn: () => dataService.compareAssets(compareAssetA, compareAssetB, timeframe),
        enabled: !!compareAssetA && !!compareAssetB,
        refetchInterval: 60000,
        placeholderData: (previousData) => previousData, // Keep previous data while fetching
    })

    const handleSelectAsset = (asset) => {
        if (selectingFor === 'A') {
            setCompareAssetA(asset)
        } else {
            setCompareAssetB(asset)
        }
        setSelectingFor(null)
        setSearchQuery('')
        setSearchResults([])
    }

    const handleSwapAssets = () => {
        const temp = compareAssetA
        setCompareAssetA(compareAssetB)
        setCompareAssetB(temp)
    }

    const popularAssets = [
        ...POPULAR_ASSETS[ASSET_CATEGORIES.US_STOCKS].slice(0, 4).map(a => ({ ...a, category: ASSET_CATEGORIES.US_STOCKS })),
        ...POPULAR_ASSETS[ASSET_CATEGORIES.CRYPTO].slice(0, 4).map(a => ({ ...a, symbol: a.id, category: ASSET_CATEGORIES.CRYPTO })),
        ...POPULAR_ASSETS[ASSET_CATEGORIES.COMMODITIES].slice(0, 2).map(a => ({ ...a, category: ASSET_CATEGORIES.COMMODITIES })),
    ]

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <section>
                <h1 className="text-2xl font-bold text-white mb-2">Compare Assets</h1>
                <p className="text-gray-400">
                    See the price of one asset relative to another. For example, see how many ounces of Gold you could buy with 1 share of AAPL.
                </p>
            </section>

            {/* Asset Selection */}
            <section>
                <GlassCard>
                    <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4">
                        {/* Asset A */}
                        <div className="flex-1">
                            <label className="text-xs text-gray-500 uppercase tracking-wider mb-2 block">
                                Asset A (Numerator)
                            </label>
                            <button
                                onClick={() => setSelectingFor(selectingFor === 'A' ? null : 'A')}
                                className={`
                  w-full flex items-center justify-between gap-3 p-4 rounded-xl
                  transition-all duration-200 text-left
                  ${selectingFor === 'A'
                                        ? 'bg-indigo-500/20 border-indigo-500/50'
                                        : 'bg-white/5 hover:bg-white/10 border-white/10'
                                    }
                  border
                `}
                            >
                                {compareAssetA ? (
                                    <div className="flex items-center gap-3">
                                        <AssetIcon 
                                            symbol={compareAssetA.symbol} 
                                            category={compareAssetA.category}
                                            image={compareAssetA.image}
                                        />
                                        <div>
                                            <p className="font-medium text-white">{compareAssetA.symbol}</p>
                                            <p className="text-sm text-gray-400">{compareAssetA.name || CATEGORY_INFO[compareAssetA.category]?.name}</p>
                                        </div>
                                    </div>
                                ) : (
                                    <span className="text-gray-400">Select asset...</span>
                                )}
                                <ChevronDown className="w-5 h-5 text-gray-400" />
                            </button>
                        </div>

                        {/* Swap Button */}
                        <button
                            onClick={handleSwapAssets}
                            disabled={!compareAssetA || !compareAssetB}
                            className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed self-center"
                        >
                            <ArrowRightLeft className="w-5 h-5 text-gray-400" />
                        </button>

                        {/* Asset B */}
                        <div className="flex-1">
                            <label className="text-xs text-gray-500 uppercase tracking-wider mb-2 block">
                                Asset B (Denominator / Unit)
                            </label>
                            <button
                                onClick={() => setSelectingFor(selectingFor === 'B' ? null : 'B')}
                                className={`
                  w-full flex items-center justify-between gap-3 p-4 rounded-xl
                  transition-all duration-200 text-left
                  ${selectingFor === 'B'
                                        ? 'bg-indigo-500/20 border-indigo-500/50'
                                        : 'bg-white/5 hover:bg-white/10 border-white/10'
                                    }
                  border
                `}
                            >
                                {compareAssetB ? (
                                    <div className="flex items-center gap-3">
                                        <AssetIcon 
                                            symbol={compareAssetB.symbol} 
                                            category={compareAssetB.category}
                                            image={compareAssetB.image}
                                        />
                                        <div>
                                            <p className="font-medium text-white">{compareAssetB.symbol}</p>
                                            <p className="text-sm text-gray-400">{compareAssetB.name || CATEGORY_INFO[compareAssetB.category]?.name}</p>
                                        </div>
                                    </div>
                                ) : (
                                    <span className="text-gray-400">Select asset...</span>
                                )}
                                <ChevronDown className="w-5 h-5 text-gray-400" />
                            </button>
                        </div>
                    </div>

                    {/* Search Dropdown */}
                    {selectingFor && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-4 p-4 bg-white/5 rounded-xl border border-white/10"
                        >
                            <div className="relative mb-4">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search for stocks, crypto, commodities..."
                                    className="glass-input pl-10"
                                    autoFocus
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery('')}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-white/10 rounded"
                                    >
                                        <X className="w-4 h-4 text-gray-500" />
                                    </button>
                                )}
                            </div>

                            {/* Search Results */}
                            {searching && (
                                <div className="text-center py-4 text-gray-500">
                                    <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
                                </div>
                            )}

                            {!searching && searchResults.length > 0 && (
                                <div className="space-y-1 max-h-60 overflow-y-auto">
                                    {searchResults.map((result, index) => (
                                        <button
                                            key={`${result.symbol}-${result.category}`}
                                            onClick={() => handleSelectAsset(result)}
                                            className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors text-left"
                                        >
                                            {result.image ? (
                                                /^(https?:\/\/|\/|data:)/.test(result.image) ? (
                                                    <img
                                                        src={result.image}
                                                        alt={result.name}
                                                        className="w-8 h-8 rounded-lg object-cover bg-white/10"
                                                        onError={(e) => {
                                                            e.target.style.display = 'none'
                                                            e.target.nextSibling.style.display = 'flex'
                                                        }}
                                                    />
                                                ) : (
                                                    <div
                                                        className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
                                                        style={{ backgroundColor: CATEGORY_INFO[result.category]?.color + '20' }}
                                                    >
                                                        {result.image}
                                                    </div>
                                                )
                                            ) : null}
                                            <div
                                                className="w-8 h-8 rounded-lg items-center justify-center text-sm font-medium text-white"
                                                style={{ 
                                                    backgroundColor: CATEGORY_INFO[result.category]?.color + '30',
                                                    display: result.image ? 'none' : 'flex'
                                                }}
                                            >
                                                {result.symbol?.charAt(0)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-white text-sm">{result.symbol}</p>
                                                <p className="text-xs text-gray-500 truncate">{result.name}</p>
                                            </div>
                                            <span
                                                className="text-xs px-2 py-1 rounded"
                                                style={{
                                                    backgroundColor: CATEGORY_INFO[result.category]?.color + '20',
                                                    color: CATEGORY_INFO[result.category]?.color,
                                                }}
                                            >
                                                {CATEGORY_INFO[result.category]?.name?.split(' ')[0]}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Popular Assets */}
                            {!searching && !searchQuery && (
                                <div>
                                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Popular Assets</p>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                        {popularAssets.map((asset) => {
                                            const assetImage = getAssetImage(asset.symbol, asset.category) || asset.icon
                                            return (
                                                <button
                                                    key={asset.symbol}
                                                    onClick={() => handleSelectAsset({ ...asset, image: assetImage })}
                                                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/5 transition-colors text-left"
                                                >
                                                    {assetImage ? (
                                                        /^(https?:\/\/|\/|data:)/.test(assetImage) ? (
                                                            <img
                                                                src={assetImage}
                                                                alt={asset.symbol}
                                                                className="w-6 h-6 rounded object-cover bg-white/10"
                                                                onError={(e) => { e.target.style.display = 'none' }}
                                                            />
                                                        ) : (
                                                            <div
                                                                className="w-6 h-6 rounded flex items-center justify-center text-sm"
                                                                style={{ backgroundColor: CATEGORY_INFO[asset.category]?.color + '20' }}
                                                            >
                                                                {assetImage}
                                                            </div>
                                                        )
                                                    ) : (
                                                        <div
                                                            className="w-6 h-6 rounded flex items-center justify-center text-xs font-medium text-white"
                                                            style={{ backgroundColor: CATEGORY_INFO[asset.category]?.color + '30' }}
                                                        >
                                                            {asset.symbol?.charAt(0)}
                                                        </div>
                                                    )}
                                                    <span className="text-sm text-white truncate">{asset.symbol}</span>
                                                </button>
                                            )
                                        })}
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}
                </GlassCard>
            </section>

            {/* Comparison Result */}
            {compareAssetA && compareAssetB && (
                <section>
                    <GlassCard>
                        {comparisonLoading && !comparisonData ? (
                            <div className="h-[600px] flex items-center justify-center">
                                <div className="text-center">
                                    <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                                    <p className="text-sm text-gray-500">Calculating comparison...</p>
                                </div>
                            </div>
                        ) : comparisonError ? (
                            <div className="text-center py-8">
                                <p className="text-red-400 mb-2">Error calculating comparison</p>
                                <p className="text-sm text-gray-500">{comparisonError.message}</p>
                            </div>
                        ) : comparisonData ? (
                            <>
                                {/* Current Ratio */}
                                <div className="text-center mb-6 p-6 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 rounded-xl">
                                    <p className="text-sm text-gray-400 mb-2">Current Value</p>
                                    <p className="text-4xl font-bold text-white">
                                        1 <span className="text-indigo-400">{comparisonData.assetA?.symbol}</span>
                                        {' = '}
                                        <span className="text-green-400">{comparisonData.currentRatio?.toFixed(6)}</span>
                                        {' '}
                                        <span className="text-purple-400">{comparisonData.assetB?.symbol}</span>
                                    </p>
                                    
                                    {/* Individual Asset Prices */}
                                    <div className="mt-4 flex flex-wrap justify-center gap-6 text-sm">
                                        <div className="group relative">
                                            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-lg cursor-help border border-transparent hover:border-indigo-500/30 transition-colors">
                                                <span className="text-indigo-400 font-medium">{comparisonData.assetA?.symbol}</span>
                                                <span className="text-gray-400">
                                                    {formatCurrency(
                                                        isUsdCategory(compareAssetA?.category) 
                                                            ? comparisonData.assetA?.price * usdInrRate 
                                                            : comparisonData.assetA?.price,
                                                        'INR'
                                                    )}
                                                </span>
                                            </div>
                                            {isUsdCategory(compareAssetA?.category) && (
                                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-xs text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none shadow-xl">
                                                    <span className="text-gray-500">Original:</span> {formatCurrency(comparisonData.assetA?.price, 'USD')}
                                                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-700"></div>
                                                </div>
                                            )}
                                        </div>
                                        <div className="group relative">
                                            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-lg cursor-help border border-transparent hover:border-purple-500/30 transition-colors">
                                                <span className="text-purple-400 font-medium">{comparisonData.assetB?.symbol}</span>
                                                <span className="text-gray-400">
                                                    {formatCurrency(
                                                        isUsdCategory(compareAssetB?.category)
                                                            ? comparisonData.assetB?.price * usdInrRate
                                                            : comparisonData.assetB?.price,
                                                        'INR'
                                                    )}
                                                </span>
                                            </div>
                                            {isUsdCategory(compareAssetB?.category) && (
                                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-xs text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none shadow-xl">
                                                    <span className="text-gray-500">Original:</span> {formatCurrency(comparisonData.assetB?.price, 'USD')}
                                                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-700"></div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Chart Controls */}
                                <div className="flex flex-wrap items-center justify-center gap-4 mb-6">
                                    <TimeframeSelector layoutId="compare" />
                                    <div className="flex items-center gap-3">
                                        {comparisonFetching && (
                                            <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                                        )}
                                        <ChartTypeSelector layoutId="compare" />
                                    </div>
                                </div>

                                {/* Chart Container - Fixed Height */}
                                <div className="relative h-[400px]">
                                    <div className={comparisonFetching ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
                                        <PriceChart
                                            data={comparisonData.data}
                                            type={chartType}
                                            height={400}
                                            currency={comparisonData.unit}
                                        />
                                    </div>
                                </div>

                                {/* Chart Analytics */}
                                {comparisonData.data?.length > 0 && (
                                    <ChartAnalytics
                                        data={comparisonData.data}
                                        currency={comparisonData.unit || 'units'}
                                        timeframe={timeframe}
                                        className="mt-6"
                                    />
                                )}

                                <p className="text-center text-xs text-gray-500 mt-4">
                                    Chart shows the price of {comparisonData.assetA?.symbol} in terms of {comparisonData.assetB?.symbol} over time
                                </p>
                            </>
                        ) : null}
                    </GlassCard>
                </section>
            )}

            {/* Instructions */}
            {(!compareAssetA || !compareAssetB) && (
                <section>
                    <GlassCard className="text-center p-8">
                        <ArrowRightLeft className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-white mb-2">
                            Select Two Assets to Compare
                        </h3>
                        <p className="text-gray-400 max-w-md mx-auto">
                            Choose an asset for both the numerator and denominator above to see how their relative values have changed over time.
                        </p>
                        <div className="mt-6 p-4 bg-white/5 rounded-xl max-w-sm mx-auto text-left">
                            <p className="text-sm text-gray-400">
                                <strong className="text-white">Example:</strong> Compare AAPL vs GC=F (Gold) to see how many ounces of gold one share of Apple is worth.
                            </p>
                        </div>
                    </GlassCard>
                </section>
            )}
        </div>
    )
}
