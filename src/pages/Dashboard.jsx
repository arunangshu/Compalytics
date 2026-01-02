import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
    TrendingUp, TrendingDown, ArrowRight,
    Zap, Globe, Newspaper
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import GlassCard from '../components/ui/GlassCard'
import AssetCard from '../components/asset/AssetCard'
import { SkeletonAssetCard } from '../components/ui/Skeleton'
import { NewsItemCompact } from '../components/news/NewsFeed'
import dataService from '../services/dataService'
import coingeckoApi from '../services/api/coingecko'
import finnhubApi from '../services/api/finnhub'
import yahooApi from '../services/api/yahoo'
import { ASSET_CATEGORIES, CATEGORY_INFO, POPULAR_ASSETS } from '../utils/constants'
import { formatCurrency, formatPercent, formatLargeNumber, getChangeColor } from '../utils/formatters'
import { useAppStore } from '../store/appStore'

export default function Dashboard() {
    const { currency } = useAppStore()

    // Fetch crypto data - include currency in queryKey to refetch when currency changes
    const { data: cryptoData, isLoading: cryptoLoading } = useQuery({
        queryKey: ['topCrypto', currency],
        queryFn: () => coingeckoApi.getTopCoins(6, currency.toLowerCase()),
        refetchInterval: 30000,
    })

    // Fetch market news
    const { data: newsData, isLoading: newsLoading } = useQuery({
        queryKey: ['marketNews'],
        queryFn: () => finnhubApi.getMarketNews('general'),
        refetchInterval: 60000,
    })

    // Fetch some Indian stocks
    const { data: indianStocks, isLoading: indianLoading } = useQuery({
        queryKey: ['indianStocks'],
        queryFn: async () => {
            const symbols = POPULAR_ASSETS[ASSET_CATEGORIES.INDIAN_STOCKS].slice(0, 6)
            const quotes = await Promise.all(
                symbols.map(s => yahooApi.getQuote(s.symbol).catch(() => null))
            )
            return quotes.filter(Boolean)
        },
        refetchInterval: 60000,
    })

    // Fetch crypto global data
    const { data: globalData } = useQuery({
        queryKey: ['cryptoGlobal'],
        queryFn: () => coingeckoApi.getGlobalData(),
    })

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Hero Section */}
            <section className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 rounded-3xl" />
                <div className="relative glass-card p-8">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                                Welcome to <span className="text-gradient">Compalytics</span>
                            </h1>
                            <p className="text-gray-400 max-w-xl">
                                Track stocks, crypto, commodities, and more. Compare any assets,
                                view real-time prices, and stay updated with market news.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Link to={`/category/${ASSET_CATEGORIES.US_STOCKS}`}>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="glass-button-primary flex items-center gap-2"
                                >
                                    <Globe className="w-4 h-4" />
                                    Explore Markets
                                </motion.button>
                            </Link>
                            <Link to="/compare">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="glass-button flex items-center gap-2"
                                >
                                    <Zap className="w-4 h-4" />
                                    Compare Assets
                                </motion.button>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Global Stats */}
            {globalData && (
                <section>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <GlassCard className="p-4">
                            <p className="text-xs text-gray-500 uppercase tracking-wider">Total Market Cap</p>
                            <p className="text-xl font-bold text-white mt-1">
                                {formatLargeNumber(globalData.total_market_cap?.usd)}
                            </p>
                            <p className={`text-sm ${getChangeColor(globalData.market_cap_change_percentage_24h_usd)}`}>
                                {formatPercent(globalData.market_cap_change_percentage_24h_usd)} (24h)
                            </p>
                        </GlassCard>
                        <GlassCard className="p-4">
                            <p className="text-xs text-gray-500 uppercase tracking-wider">24h Volume</p>
                            <p className="text-xl font-bold text-white mt-1">
                                {formatLargeNumber(globalData.total_volume?.usd)}
                            </p>
                        </GlassCard>
                        <GlassCard className="p-4">
                            <p className="text-xs text-gray-500 uppercase tracking-wider">BTC Dominance</p>
                            <p className="text-xl font-bold text-white mt-1">
                                {globalData.market_cap_percentage?.btc?.toFixed(1)}%
                            </p>
                        </GlassCard>
                        <GlassCard className="p-4">
                            <p className="text-xs text-gray-500 uppercase tracking-wider">Active Cryptos</p>
                            <p className="text-xl font-bold text-white mt-1">
                                {globalData.active_cryptocurrencies?.toLocaleString()}
                            </p>
                        </GlassCard>
                    </div>
                </section>
            )}

            {/* Main Grid */}
            <div className="grid lg:grid-cols-3 gap-6">
                {/* Left Column - Crypto & Indian Stocks */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Cryptocurrencies */}
                    <section>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                                <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                                Cryptocurrencies
                            </h2>
                            <Link
                                to={`/category/${ASSET_CATEGORIES.CRYPTO}`}
                                className="text-sm text-gray-400 hover:text-white flex items-center gap-1 transition-colors"
                            >
                                View all <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-3">
                            {cryptoLoading ? (
                                Array.from({ length: 6 }).map((_, i) => (
                                    <SkeletonAssetCard key={i} />
                                ))
                            ) : (
                                cryptoData?.slice(0, 6).map((coin, index) => (
                                    <motion.div
                                        key={coin.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                    >
                                        <AssetCard
                                            symbol={coin.symbol}
                                            name={coin.name}
                                            price={coin.price}
                                            changePercent={coin.change24h}
                                            currency={currency}
                                            category={ASSET_CATEGORIES.CRYPTO}
                                            image={coin.image}
                                        />
                                    </motion.div>
                                ))
                            )}
                        </div>
                    </section>

                    {/* Indian Stocks */}
                    <section>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                                <div className="w-2 h-2 bg-orange-500 rounded-full" />
                                Indian Stocks
                            </h2>
                            <Link
                                to={`/category/${ASSET_CATEGORIES.INDIAN_STOCKS}`}
                                className="text-sm text-gray-400 hover:text-white flex items-center gap-1 transition-colors"
                            >
                                View all <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-3">
                            {indianLoading ? (
                                Array.from({ length: 6 }).map((_, i) => (
                                    <SkeletonAssetCard key={i} />
                                ))
                            ) : (
                                indianStocks?.slice(0, 6).map((stock, index) => (
                                    <motion.div
                                        key={stock.symbol}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                    >
                                        <AssetCard
                                            symbol={stock.symbol}
                                            name={stock.name}
                                            price={stock.price}
                                            change={stock.change}
                                            changePercent={stock.changePercent}
                                            currency="INR"
                                            category={ASSET_CATEGORIES.INDIAN_STOCKS}
                                        />
                                    </motion.div>
                                ))
                            )}
                        </div>
                    </section>
                </div>

                {/* Right Column - News */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                            <Newspaper className="w-4 h-4 text-indigo-400" />
                            Market News
                        </h2>
                    </div>
                    <GlassCard className="p-0 overflow-hidden">
                        <div className="max-h-[600px] overflow-y-auto divide-y divide-white/5">
                            {newsLoading ? (
                                <div className="p-8 text-center">
                                    <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
                                </div>
                            ) : (
                                newsData?.slice(0, 10).map((article, index) => (
                                    <NewsItemCompact key={article.id || index} article={article} />
                                ))
                            )}
                        </div>
                    </GlassCard>
                </div>
            </div>

            {/* Categories Grid */}
            <section>
                <h2 className="text-lg font-semibold text-white mb-4">Explore Categories</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {Object.entries(CATEGORY_INFO).map(([key, info], index) => (
                        <motion.div
                            key={key}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                        >
                            <Link to={`/category/${key}`}>
                                <GlassCard className="group">
                                    <div
                                        className="w-12 h-12 rounded-xl flex items-center justify-center mb-3"
                                        style={{ backgroundColor: info.color + '20' }}
                                    >
                                        <TrendingUp
                                            className="w-6 h-6"
                                            style={{ color: info.color }}
                                        />
                                    </div>
                                    <h3 className="font-semibold text-white group-hover:text-indigo-400 transition-colors">
                                        {info.name}
                                    </h3>
                                    <p className="text-sm text-gray-500 mt-1">
                                        {info.description}
                                    </p>
                                </GlassCard>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </section>
        </div>
    )
}
