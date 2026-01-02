import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAppStore = create(
    persist(
        (set, get) => ({
            // Theme
            theme: 'dark',
            toggleTheme: () => set((state) => ({
                theme: state.theme === 'dark' ? 'light' : 'dark'
            })),
            setTheme: (theme) => set({ theme }),

            // Currency preference
            currency: 'INR',
            setCurrency: (currency) => set({ currency }),
            toggleCurrency: () => set((state) => ({
                currency: state.currency === 'INR' ? 'USD' : 'INR'
            })),

            // Sidebar
            sidebarOpen: true,
            toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
            setSidebarOpen: (open) => set({ sidebarOpen: open }),

            // Search
            searchOpen: false,
            setSearchOpen: (open) => set({ searchOpen: open }),
            searchQuery: '',
            setSearchQuery: (query) => set({ searchQuery: query }),
            searchHistory: [],
            addToSearchHistory: (item) => set((state) => {
                const history = state.searchHistory.filter(h => h.symbol !== item.symbol)
                return { searchHistory: [item, ...history].slice(0, 10) }
            }),
            clearSearchHistory: () => set({ searchHistory: [] }),

            // Compare feature
            compareMode: false,
            setCompareMode: (mode) => set({ compareMode: mode }),
            compareAssetA: null,
            compareAssetB: null,
            setCompareAssetA: (asset) => set({ compareAssetA: asset }),
            setCompareAssetB: (asset) => set({ compareAssetB: asset }),
            swapCompareAssets: () => set((state) => ({
                compareAssetA: state.compareAssetB,
                compareAssetB: state.compareAssetA,
            })),
            clearCompare: () => set({
                compareMode: false,
                compareAssetA: null,
                compareAssetB: null,
            }),

            // Current asset view
            currentAsset: null,
            setCurrentAsset: (asset) => set({ currentAsset: asset }),

            // Timeframe
            timeframe: '1M',
            setTimeframe: (tf) => set({ timeframe: tf }),

            // Chart type
            chartType: 'area', // 'area', 'candlestick', 'line'
            setChartType: (type) => set({ chartType: type }),

            // Watchlist (for future use)
            watchlist: [],
            addToWatchlist: (asset) => set((state) => {
                if (state.watchlist.some(w => w.symbol === asset.symbol)) return state
                return { watchlist: [...state.watchlist, asset] }
            }),
            removeFromWatchlist: (symbol) => set((state) => ({
                watchlist: state.watchlist.filter(w => w.symbol !== symbol)
            })),

            // USD/INR rate cache
            usdInrRate: 90.0, // Default, will be updated
            setUsdInrRate: (rate) => set({ usdInrRate: rate }),

            // API Status tracking - tracks when fallback/cached data is used
            apiStatus: {
                exchangeRate: { usingFallback: false, lastError: null, lastUpdated: null },
                finnhub: { usingFallback: false, lastError: null, lastUpdated: null },
                yahoo: { usingFallback: false, lastError: null, lastUpdated: null },
                coingecko: { usingFallback: false, lastError: null, lastUpdated: null },
                newsapi: { usingFallback: false, lastError: null, lastUpdated: null },
            },
            setApiStatus: (service, status) => set((state) => ({
                apiStatus: {
                    ...state.apiStatus,
                    [service]: { ...state.apiStatus[service], ...status, lastUpdated: Date.now() }
                }
            })),
            clearApiStatus: (service) => set((state) => ({
                apiStatus: {
                    ...state.apiStatus,
                    [service]: { usingFallback: false, lastError: null, lastUpdated: null }
                }
            })),
            hasAnyApiFallback: () => {
                const status = get().apiStatus
                return Object.values(status).some(s => s.usingFallback)
            },

            // Icon cache - stores loaded icons to prevent repeated lookups
            iconCache: {},
            setIcon: (key, url) => set((state) => ({
                iconCache: { ...state.iconCache, [key]: url }
            })),
            getIcon: (key) => get().iconCache[key],
        }),
        {
            name: 'compalytics-storage',
            partialize: (state) => ({
                theme: state.theme,
                currency: state.currency,
                searchHistory: state.searchHistory,
                watchlist: state.watchlist,
                timeframe: state.timeframe,
                chartType: state.chartType,
                iconCache: state.iconCache,
            }),
        }
    )
)

// Apply theme on load
if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('compalytics-storage')
    if (stored) {
        try {
            const { state } = JSON.parse(stored)
            if (state?.theme === 'light') {
                document.documentElement.classList.add('light')
            }
        } catch (e) {
            console.error('Error parsing stored state:', e)
        }
    }
}
