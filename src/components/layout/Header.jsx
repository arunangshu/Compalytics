import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Search, Moon, Sun, IndianRupee, DollarSign,
    Menu, X, TrendingUp, Scale, AlertTriangle
} from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import { IconButton } from '../ui/Button'
import { ASSET_CATEGORIES } from '../../utils/constants'

export default function Header() {
    const location = useLocation()
    const [showApiWarning, setShowApiWarning] = useState(false)
    const {
        theme,
        toggleTheme,
        currency,
        toggleCurrency,
        setSearchOpen,
        sidebarOpen,
        setSidebarOpen,
        apiStatus,
    } = useAppStore()

    // Check if any API is using fallback data
    const hasApiFallback = Object.values(apiStatus).some(s => s.usingFallback)
    const fallbackServices = Object.entries(apiStatus)
        .filter(([_, status]) => status.usingFallback)
        .map(([service, status]) => ({ service, error: status.lastError }))

    // Determine if currency toggle should be shown
    // Show only for US Stocks, Crypto, Commodities, ETFs, and Compare page
    const shouldShowCurrencyToggle = () => {
        const path = location.pathname
        
        // Always show on dashboard, compare page
        if (path === '/' || path === '/compare') return true
        
        // Check category pages
        if (path.startsWith('/category/')) {
            const category = path.split('/category/')[1]
            return [
                ASSET_CATEGORIES.US_STOCKS,
                ASSET_CATEGORIES.CRYPTO,
                ASSET_CATEGORIES.COMMODITIES,
                ASSET_CATEGORIES.ETFS,
            ].includes(category)
        }
        
        // Check asset pages
        if (path.startsWith('/asset/')) {
            const parts = path.split('/')
            const category = parts[2]
            return [
                ASSET_CATEGORIES.US_STOCKS,
                ASSET_CATEGORIES.CRYPTO,
                ASSET_CATEGORIES.COMMODITIES,
                ASSET_CATEGORIES.ETFS,
            ].includes(category)
        }
        
        return false
    }

    return (
        <header className="sticky top-0 z-40 glass-dark border-b border-white/5 flex-shrink-0">
            <div className="flex items-center justify-between h-16 px-4 lg:px-6">
                {/* Left: Logo & Menu Toggle */}
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="lg:hidden p-2 hover:bg-white/5 rounded-lg transition-colors"
                    >
                        {sidebarOpen ? (
                            <X className="w-5 h-5 text-gray-400" />
                        ) : (
                            <Menu className="w-5 h-5 text-gray-400" />
                        )}
                    </button>

                    <Link to="/" className="flex items-center gap-3">
                        <div className="relative">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-glow-sm">
                                <TrendingUp className="w-5 h-5 text-white" />
                            </div>
                            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-surface" />
                        </div>
                        <div className="hidden sm:block">
                            <h1 className="font-bold text-lg text-white tracking-tight">
                                Compalytics
                            </h1>
                            <p className="text-[10px] text-gray-500 -mt-0.5 tracking-wide">
                                Financial Analytics
                            </p>
                        </div>
                    </Link>
                </div>

                {/* Center: Search */}
                <button
                    onClick={() => setSearchOpen(true)}
                    className="flex items-center gap-3 px-4 py-2 mx-4 flex-1 max-w-xl 
                     bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20
                     rounded-xl transition-all group"
                >
                    <Search className="w-4 h-4 text-gray-500 group-hover:text-gray-400" />
                    <span className="text-gray-500 group-hover:text-gray-400 text-sm hidden sm:block">
                        Search stocks, crypto, commodities...
                    </span>
                    <span className="text-gray-500 group-hover:text-gray-400 text-sm sm:hidden">
                        Search...
                    </span>
                    <kbd className="hidden md:flex items-center gap-1 ml-auto px-2 py-0.5 text-xs text-gray-600 bg-white/5 rounded-md border border-white/10">
                        <span className="text-[10px]">⌘</span>K
                    </kbd>
                </button>

                {/* Right: Actions */}
                <div className="flex items-center gap-2">
                    {/* API Fallback Warning */}
                    {hasApiFallback && (
                        <div className="relative">
                            <button
                                onClick={() => setShowApiWarning(!showApiWarning)}
                                className="flex items-center gap-1.5 px-2 py-1.5 bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/30 rounded-lg transition-colors"
                                title="Some data may be using cached/fallback values"
                            >
                                <AlertTriangle className="w-4 h-4 text-yellow-500" />
                                <span className="text-xs text-yellow-500 hidden sm:inline">Fallback Data</span>
                            </button>
                            
                            {/* Dropdown */}
                            <AnimatePresence>
                                {showApiWarning && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="absolute right-0 top-full mt-2 w-64 p-3 bg-gray-900 border border-yellow-500/30 rounded-xl shadow-xl z-50"
                                    >
                                        <div className="flex items-center gap-2 mb-2 pb-2 border-b border-white/10">
                                            <AlertTriangle className="w-4 h-4 text-yellow-500" />
                                            <span className="text-sm font-medium text-yellow-500">Using Fallback Data</span>
                                        </div>
                                        <p className="text-xs text-gray-400 mb-2">
                                            Some API calls failed. Cached or default values are being used:
                                        </p>
                                        <ul className="space-y-1">
                                            {fallbackServices.map(({ service, error }) => (
                                                <li key={service} className="flex items-start gap-2 text-xs">
                                                    <span className="w-2 h-2 mt-1 rounded-full bg-yellow-500 flex-shrink-0" />
                                                    <div>
                                                        <span className="text-gray-300 capitalize">{service}</span>
                                                        {error && (
                                                            <p className="text-gray-500 text-[10px]">{error}</p>
                                                        )}
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    )}

                    {/* Compare Link */}
                    <Link
                        to="/compare"
                        className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                    >
                        <Scale className="w-4 h-4" />
                        <span className="hidden md:inline">Compare</span>
                    </Link>

                    {/* Currency Toggle - Only for USD-based assets */}
                    {shouldShowCurrencyToggle() && (
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={toggleCurrency}
                            className="flex items-center gap-1 px-3 py-1.5 bg-white/5 hover:bg-white/10 
                           border border-white/10 rounded-lg transition-colors"
                        >
                            <motion.div
                                key={currency}
                                initial={{ y: -10, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: 10, opacity: 0 }}
                            >
                                {currency === 'INR' ? (
                                    <IndianRupee className="w-4 h-4 text-orange-400" />
                                ) : (
                                    <DollarSign className="w-4 h-4 text-green-400" />
                                )}
                            </motion.div>
                            <span className="text-sm font-medium text-gray-300">
                                {currency}
                            </span>
                        </motion.button>
                    )}

                    {/* Theme Toggle */}
                    <IconButton
                        icon={theme === 'dark' ? (
                            <Sun className="w-5 h-5 text-yellow-400" />
                        ) : (
                            <Moon className="w-5 h-5 text-indigo-400" />
                        )}
                        onClick={() => {
                            toggleTheme()
                            document.documentElement.classList.toggle('light')
                        }}
                        className="hover:bg-white/10"
                    />
                </div>
            </div>
        </header>
    )
}
