import { useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, Clock, TrendingUp, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../../store/appStore'
import dataService from '../../services/dataService'
import { CATEGORY_INFO } from '../../utils/constants'

export default function SearchModal() {
    const navigate = useNavigate()
    const {
        searchOpen,
        setSearchOpen,
        searchQuery,
        setSearchQuery,
        searchHistory,
        addToSearchHistory,
    } = useAppStore()

    const [results, setResults] = useState([])
    const [loading, setLoading] = useState(false)
    const [selectedIndex, setSelectedIndex] = useState(0)

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault()
                setSearchOpen(!searchOpen)
            }

            if (!searchOpen) return

            if (e.key === 'Escape') {
                setSearchOpen(false)
            } else if (e.key === 'ArrowDown') {
                e.preventDefault()
                setSelectedIndex(i => Math.min(i + 1, results.length - 1))
            } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setSelectedIndex(i => Math.max(i - 1, 0))
            } else if (e.key === 'Enter' && results[selectedIndex]) {
                handleSelect(results[selectedIndex])
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [searchOpen, results, selectedIndex])

    // Search with debounce
    useEffect(() => {
        if (!searchQuery || searchQuery.length < 2) {
            setResults([])
            return
        }

        const timeoutId = setTimeout(async () => {
            setLoading(true)
            try {
                const searchResults = await dataService.searchAll(searchQuery)
                setResults(searchResults)
                setSelectedIndex(0)
            } catch (error) {
                console.error('Search error:', error)
                setResults([])
            } finally {
                setLoading(false)
            }
        }, 300)

        return () => clearTimeout(timeoutId)
    }, [searchQuery])

    // Reset on close
    useEffect(() => {
        if (!searchOpen) {
            setSearchQuery('')
            setResults([])
            setSelectedIndex(0)
        }
    }, [searchOpen])

    const handleSelect = useCallback((item) => {
        addToSearchHistory(item)
        setSearchOpen(false)

        // Navigate to asset page
        const category = item.category
        navigate(`/asset/${category}/${encodeURIComponent(item.symbol)}`)
    }, [navigate, addToSearchHistory, setSearchOpen])

    const getCategoryIcon = (category) => {
        const info = CATEGORY_INFO[category]
        return info?.color || '#6366f1'
    }

    return (
        <AnimatePresence>
            {searchOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                        onClick={() => setSearchOpen(false)}
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -20 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="fixed top-[15%] left-0 right-0 mx-auto w-full max-w-2xl px-4 z-50"
                    >
                        <div className="glass-card p-0 overflow-hidden">
                            {/* Search Input */}
                            <div className="flex items-center gap-3 p-4 border-b border-white/10">
                                <Search className="w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search stocks, crypto, commodities, mutual funds..."
                                    className="flex-1 bg-transparent outline-none text-white placeholder-gray-500"
                                    autoFocus
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery('')}
                                        className="p-1 hover:bg-white/10 rounded-lg"
                                    >
                                        <X className="w-4 h-4 text-gray-400" />
                                    </button>
                                )}
                                <kbd className="hidden sm:flex items-center gap-1 px-2 py-1 text-xs text-gray-500 bg-white/5 rounded-lg border border-white/10">
                                    ESC
                                </kbd>
                            </div>

                            {/* Results */}
                            <div className="max-h-96 overflow-y-auto">
                                {/* Loading state */}
                                {loading && (
                                    <div className="p-8 text-center text-gray-400">
                                        <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                                        Searching...
                                    </div>
                                )}

                                {/* No results */}
                                {!loading && searchQuery.length >= 2 && results.length === 0 && (
                                    <div className="p-8 text-center text-gray-400">
                                        No results found for "{searchQuery}"
                                    </div>
                                )}

                                {/* Search results */}
                                {!loading && results.length > 0 && (
                                    <div className="p-2">
                                        {results.map((result, index) => (
                                            <motion.button
                                                key={`${result.symbol}-${result.category}`}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.03 }}
                                                onClick={() => handleSelect(result)}
                                                className={`
                          w-full flex items-center gap-3 p-3 rounded-xl text-left
                          transition-colors duration-150
                          ${index === selectedIndex ? 'bg-white/10' : 'hover:bg-white/5'}
                        `}
                                            >
                                                {/* Icon/Image */}
                                                {result.image ? (
                                                    <img
                                                        src={result.image}
                                                        alt={result.name}
                                                        className="w-8 h-8 rounded-full"
                                                    />
                                                ) : (
                                                    <div
                                                        className="w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold text-sm"
                                                        style={{ backgroundColor: getCategoryIcon(result.category) + '30' }}
                                                    >
                                                        {result.symbol?.charAt(0)}
                                                    </div>
                                                )}

                                                {/* Info */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-medium text-white truncate">
                                                            {result.symbol}
                                                        </span>
                                                        <span
                                                            className="px-2 py-0.5 text-xs rounded-full"
                                                            style={{
                                                                backgroundColor: getCategoryIcon(result.category) + '20',
                                                                color: getCategoryIcon(result.category),
                                                            }}
                                                        >
                                                            {CATEGORY_INFO[result.category]?.name || result.category}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-gray-400 truncate">
                                                        {result.name}
                                                    </p>
                                                </div>

                                                <ArrowRight className="w-4 h-4 text-gray-500" />
                                            </motion.button>
                                        ))}
                                    </div>
                                )}

                                {/* Recent searches */}
                                {!loading && !searchQuery && searchHistory.length > 0 && (
                                    <div className="p-2">
                                        <div className="px-3 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                            <Clock className="w-3 h-3" />
                                            Recent Searches
                                        </div>
                                        {searchHistory.slice(0, 5).map((item, index) => (
                                            <button
                                                key={`history-${item.symbol}-${index}`}
                                                onClick={() => handleSelect(item)}
                                                className="w-full flex items-center gap-3 p-3 rounded-xl text-left hover:bg-white/5 transition-colors"
                                            >
                                                <div
                                                    className="w-8 h-8 rounded-full flex items-center justify-center text-white font-semibold text-sm"
                                                    style={{ backgroundColor: getCategoryIcon(item.category) + '30' }}
                                                >
                                                    {item.symbol?.charAt(0)}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <span className="font-medium text-white">{item.symbol}</span>
                                                    <p className="text-sm text-gray-400 truncate">{item.name}</p>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {/* Quick categories */}
                                {!loading && !searchQuery && searchHistory.length === 0 && (
                                    <div className="p-4">
                                        <div className="px-3 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                            <TrendingUp className="w-3 h-3" />
                                            Popular Categories
                                        </div>
                                        <div className="grid grid-cols-2 gap-2 mt-2">
                                            {Object.entries(CATEGORY_INFO).slice(0, 4).map(([key, info]) => (
                                                <button
                                                    key={key}
                                                    onClick={() => {
                                                        setSearchOpen(false)
                                                        navigate(`/category/${key}`)
                                                    }}
                                                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors text-left"
                                                >
                                                    <div
                                                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                                                        style={{ backgroundColor: info.color + '20' }}
                                                    >
                                                        <div style={{ color: info.color }}>
                                                            <TrendingUp className="w-4 h-4" />
                                                        </div>
                                                    </div>
                                                    <span className="text-sm text-white">{info.name}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="p-3 border-t border-white/10 flex items-center justify-between text-xs text-gray-500">
                                <div className="flex items-center gap-4">
                                    <span className="flex items-center gap-1">
                                        <kbd className="px-1.5 py-0.5 bg-white/5 rounded">↑</kbd>
                                        <kbd className="px-1.5 py-0.5 bg-white/5 rounded">↓</kbd>
                                        navigate
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <kbd className="px-1.5 py-0.5 bg-white/5 rounded">↵</kbd>
                                        select
                                    </span>
                                </div>
                                <span className="hidden sm:block">
                                    Press <kbd className="px-1.5 py-0.5 bg-white/5 rounded">Ctrl</kbd> + <kbd className="px-1.5 py-0.5 bg-white/5 rounded">K</kbd> to search
                                </span>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}
