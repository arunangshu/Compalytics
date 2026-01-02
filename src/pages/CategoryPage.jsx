import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, Filter, ArrowUpDown, ArrowUp, ArrowDown, TrendingUp, Building2, Bitcoin, Gem, PieChart, Wallet, Banknote, TrendingDown, Activity, DollarSign, Flame, Sparkles, Cpu, Building, Rocket, Zap, Fuel, Wheat, CircleDot, Factory, Droplets, Loader2 } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import GlassCard from '../components/ui/GlassCard'
import AssetCard from '../components/asset/AssetCard'
import { SkeletonAssetCard } from '../components/ui/Skeleton'
import yahooApi from '../services/api/yahoo'
import coingeckoApi from '../services/api/coingecko'
import mfapiApi from '../services/api/mfapi'
import currencyApi from '../services/api/currency'
import dataService, { getAssetImage } from '../services/dataService'
import { ASSET_CATEGORIES, CATEGORY_INFO, POPULAR_ASSETS } from '../utils/constants'
import { useAppStore } from '../store/appStore'

// US Stock filter types for dynamic fetching (uses Yahoo predefined screeners)
const STOCK_FILTERS = {
    POPULAR: 'popular',
    TOP_GAINERS: 'day_gainers',
    TOP_LOSERS: 'day_losers',
    MOST_ACTIVE: 'most_actives',
    UNDERVALUED_GROWTH: 'undervalued_growth_stocks',
    TECH_GROWTH: 'growth_technology_stocks',
    UNDERVALUED_LARGE: 'undervalued_large_caps',
    SMALL_CAP_GAINERS: 'small_cap_gainers',
    AGGRESSIVE_SMALL: 'aggressive_small_caps',
}

// Indian Stock filter types (uses Yahoo predefined screeners with _in suffix)
const INDIAN_STOCK_FILTERS = {
    POPULAR: 'popular',
    TOP_GAINERS: 'day_gainers_in',
    TOP_LOSERS: 'day_losers_in',
    MOST_ACTIVE: 'most_actives_in',
}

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

// Map US stock symbols to company domains for logo fetching
const US_COMPANY_DOMAINS = {
    'AAPL': 'apple.com',
    'MSFT': 'microsoft.com',
    'GOOGL': 'google.com',
    'GOOG': 'google.com',
    'AMZN': 'amazon.com',
    'META': 'meta.com',
    'TSLA': 'tesla.com',
    'NVDA': 'nvidia.com',
    'JPM': 'jpmorganchase.com',
    'V': 'visa.com',
    'MA': 'mastercard.com',
    'DIS': 'disney.com',
    'NFLX': 'netflix.com',
    'PYPL': 'paypal.com',
    'INTC': 'intel.com',
    'AMD': 'amd.com',
    'CRM': 'salesforce.com',
    'ORCL': 'oracle.com',
    'IBM': 'ibm.com',
    'CSCO': 'cisco.com',
    'ADBE': 'adobe.com',
    'QCOM': 'qualcomm.com',
    'TXN': 'ti.com',
    'AVGO': 'broadcom.com',
    'COST': 'costco.com',
    'WMT': 'walmart.com',
    'HD': 'homedepot.com',
    'NKE': 'nike.com',
    'MCD': 'mcdonalds.com',
    'SBUX': 'starbucks.com',
    'KO': 'coca-cola.com',
    'PEP': 'pepsico.com',
    'BA': 'boeing.com',
    'CAT': 'caterpillar.com',
    'GE': 'ge.com',
    'XOM': 'exxonmobil.com',
    'CVX': 'chevron.com',
}

// Map Indian stock symbols to company domains
const INDIAN_COMPANY_DOMAINS = {
    'RELIANCE': 'ril.com',
    'TCS': 'tcs.com',
    'HDFCBANK': 'hdfcbank.com',
    'INFY': 'infosys.com',
    'ICICIBANK': 'icicibank.com',
    'HINDUNILVR': 'hul.co.in',
    'SBIN': 'sbi.co.in',
    'BHARTIARTL': 'airtel.in',
    'ITC': 'itcportal.com',
    'KOTAKBANK': 'kotak.com',
    'LT': 'larsentoubro.com',
    'AXISBANK': 'axisbank.com',
    'WIPRO': 'wipro.com',
    'HCLTECH': 'hcltech.com',
    'MARUTI': 'marutisuzuki.com',
    'TATAMOTORS': 'tatamotors.com',
    'TATASTEEL': 'tatasteel.com',
    'SUNPHARMA': 'sunpharma.com',
    'BAJFINANCE': 'bajajfinserv.in',
    'TECHM': 'techmahindra.com',
    'ASIANPAINT': 'asianpaints.com',
    'TITAN': 'titan.co.in',
    'ULTRACEMCO': 'ultratechcement.com',
    'NESTLEIND': 'nestle.in',
    'POWERGRID': 'powergrid.in',
    'ONGC': 'ongcindia.com',
    'NTPC': 'ntpc.co.in',
    'COALINDIA': 'coalindia.in',
    'JSWSTEEL': 'jsw.in',
    'ADANIENT': 'adani.com',
    'ADANIPORTS': 'adaniports.com',
    'BAJAJFINSV': 'bajajfinserv.in',
    'DRREDDY': 'drreddys.com',
    'CIPLA': 'cipla.com',
    'DIVISLAB': 'divislabs.com',
    'BRITANNIA': 'britannia.co.in',
    'EICHERMOT': 'eicher.in',
    'HEROMOTOCO': 'heromotocorp.com',
    'M&M': 'mahindra.com',
    'GRASIM': 'grasim.com',
    'INDUSINDBK': 'indusind.com',
    'SBILIFE': 'sbilife.co.in',
    'HDFCLIFE': 'hdfclife.com',
    'APOLLOHOSP': 'apollohospitals.com',
    'TATACONSUM': 'tataconsumer.com',
}

function getCompanyDomain(symbol) {
    return US_COMPANY_DOMAINS[symbol] || null
}

function getIndianCompanyDomain(symbol) {
    return INDIAN_COMPANY_DOMAINS[symbol] || null
}

export default function CategoryPage() {
    const { categoryId } = useParams()
    const { currency } = useAppStore()
    const [searchQuery, setSearchQuery] = useState('')
    const [sortBy, setSortBy] = useState('name') // 'name', 'price', 'change'
    const [sortOrder, setSortOrder] = useState('asc')
    const [stockFilter, setStockFilter] = useState(STOCK_FILTERS.POPULAR) // For US stocks dynamic lists
    const [indianStockFilter, setIndianStockFilter] = useState(INDIAN_STOCK_FILTERS.POPULAR) // For Indian stocks screeners
    const [dynamicSearchResults, setDynamicSearchResults] = useState([])
    const [isSearching, setIsSearching] = useState(false)

    const categoryInfo = CATEGORY_INFO[categoryId]

    // Check if this category supports dynamic search
    const supportsDynamicSearch = [
        ASSET_CATEGORIES.US_STOCKS,
        ASSET_CATEGORIES.INDIAN_STOCKS,
        ASSET_CATEGORIES.ETFS,
        ASSET_CATEGORIES.MUTUAL_FUNDS,
        ASSET_CATEGORIES.CRYPTO,
        ASSET_CATEGORIES.COMMODITIES,
    ].includes(categoryId)

    // Check if this is a category that supports dynamic filters (screener tabs)
    const supportsDynamicFilters = categoryId === ASSET_CATEGORIES.US_STOCKS
    
    // Check if this is Indian stocks (supports Yahoo screeners with _in suffix)
    const isIndianStocks = categoryId === ASSET_CATEGORIES.INDIAN_STOCKS

    // Check if this category needs USD to INR conversion
    const isUsdCategory = [
        ASSET_CATEGORIES.US_STOCKS,
        ASSET_CATEGORIES.CRYPTO,
        ASSET_CATEGORIES.COMMODITIES,
        ASSET_CATEGORIES.ETFS,
    ].includes(categoryId)

    // Dynamic search for all categories
    useEffect(() => {
        if (searchQuery.length < 2) {
            setDynamicSearchResults([])
            return
        }

        const timeoutId = setTimeout(async () => {
            setIsSearching(true)
            try {
                if (categoryId === ASSET_CATEGORIES.ETFS) {
                    // Search Yahoo for ETFs
                    const results = await yahooApi.searchSymbols(searchQuery)
                    const etfResults = results.filter(r => r.type === 'ETF')
                    // Fetch quotes for found ETFs
                    const quotes = await Promise.all(
                        etfResults.slice(0, 10).map(async (r) => {
                            try {
                                const quote = await yahooApi.getQuote(r.symbol)
                                return {
                                    ...quote,
                                    category: ASSET_CATEGORIES.ETFS,
                                    image: getAssetImage(r.symbol, ASSET_CATEGORIES.ETFS),
                                }
                            } catch (e) {
                                return null
                            }
                        })
                    )
                    setDynamicSearchResults(quotes.filter(Boolean))
                } else if (categoryId === ASSET_CATEGORIES.MUTUAL_FUNDS) {
                    // Search MFapi for mutual funds
                    const results = await mfapiApi.searchSchemes(searchQuery)
                    const mfQuotes = await Promise.all(
                        results.slice(0, 10).map(async (r) => {
                            try {
                                const mf = await mfapiApi.getSchemeDetails(r.schemeCode)
                                return {
                                    symbol: String(mf.schemeCode),
                                    name: mf.schemeName,
                                    price: mf.currentNav,
                                    changePercent: mf.changePercent,
                                    category: ASSET_CATEGORIES.MUTUAL_FUNDS,
                                    fundHouse: mf.fundHouse,
                                    currency: 'INR',
                                }
                            } catch (e) {
                                return null
                            }
                        })
                    )
                    setDynamicSearchResults(mfQuotes.filter(Boolean))
                } else if (categoryId === ASSET_CATEGORIES.US_STOCKS || 
                           categoryId === ASSET_CATEGORIES.INDIAN_STOCKS) {
                    // Search Yahoo for stocks
                    const results = await yahooApi.searchSymbols(searchQuery)
                    // Filter for Indian (.NS, .BO) or US stocks based on category
                    const stockResults = categoryId === ASSET_CATEGORIES.INDIAN_STOCKS
                        ? results.filter(r => r.symbol.endsWith('.NS') || r.symbol.endsWith('.BO'))
                        : results.filter(r => r.type === 'EQUITY' && !r.symbol.includes('.'))
                    
                    const quotes = await Promise.all(
                        stockResults.slice(0, 10).map(async (r) => {
                            try {
                                const quote = await yahooApi.getQuote(r.symbol)
                                const cleanSymbol = r.symbol.replace('.NS', '').replace('.BO', '')
                                const domain = categoryId === ASSET_CATEGORIES.INDIAN_STOCKS
                                    ? getIndianCompanyDomain(cleanSymbol)
                                    : getCompanyDomain(cleanSymbol)
                                const logoUrl = domain 
                                    ? `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
                                    : null
                                return {
                                    ...quote,
                                    category: categoryId,
                                    image: logoUrl,
                                }
                            } catch (e) {
                                return null
                            }
                        })
                    )
                    setDynamicSearchResults(quotes.filter(Boolean))
                } else if (categoryId === ASSET_CATEGORIES.CRYPTO) {
                    // Search CoinGecko for crypto
                    try {
                        const searchResults = await coingeckoApi.searchCoins(searchQuery)
                        const coinQuotes = await Promise.all(
                            searchResults.slice(0, 10).map(async (coin) => {
                                try {
                                    const data = await coingeckoApi.getCoinData(coin.id)
                                    return {
                                        symbol: coin.id,
                                        name: coin.name,
                                        price: data.market_data?.current_price?.usd || 0,
                                        changePercent: data.market_data?.price_change_percentage_24h || 0,
                                        marketCap: data.market_data?.market_cap?.usd || 0,
                                        image: coin.large || coin.thumb,
                                        category: ASSET_CATEGORIES.CRYPTO,
                                        currency: 'USD',
                                    }
                                } catch (e) {
                                    return null
                                }
                            })
                        )
                        setDynamicSearchResults(coinQuotes.filter(Boolean))
                    } catch (e) {
                        console.error('Crypto search error:', e)
                    }
                } else if (categoryId === ASSET_CATEGORIES.COMMODITIES) {
                    // Search Yahoo for commodities (limited - filter by known commodity symbols)
                    const results = await yahooApi.searchSymbols(searchQuery)
                    const commodityTypes = ['FUTURE', 'COMMODITY', 'INDEX']
                    const commodityResults = results.filter(r => 
                        commodityTypes.includes(r.type) || r.symbol.includes('=F')
                    )
                    
                    const quotes = await Promise.all(
                        commodityResults.slice(0, 10).map(async (r) => {
                            try {
                                const quote = await yahooApi.getQuote(r.symbol)
                                return {
                                    ...quote,
                                    category: ASSET_CATEGORIES.COMMODITIES,
                                    image: '📦', // Default commodity icon
                                }
                            } catch (e) {
                                return null
                            }
                        })
                    )
                    setDynamicSearchResults(quotes.filter(Boolean))
                }
            } catch (e) {
                console.error('Dynamic search error:', e)
            } finally {
                setIsSearching(false)
            }
        }, 500) // Debounce 500ms

        return () => clearTimeout(timeoutId)
    }, [searchQuery, categoryId])

    // Fetch USD/INR rate for conversion
    const { data: usdInrRate = 90.0 } = useQuery({
        queryKey: ['usdInrRate'],
        queryFn: () => dataService.getUsdInrRate(),
        enabled: isUsdCategory && currency === 'INR',
        staleTime: 5 * 60 * 1000,
    })

    // Fetch data based on category
    const { data: assets, isLoading, error } = useQuery({
        queryKey: ['category', categoryId, currency, stockFilter, indianStockFilter],
        queryFn: async () => {
            switch (categoryId) {
                case ASSET_CATEGORIES.CRYPTO:
                    const cryptos = await coingeckoApi.getTopCoins(50, currency.toLowerCase())
                    return cryptos.map(c => ({
                        symbol: c.id,
                        name: c.name,
                        price: c.price,
                        changePercent: c.change24h,
                        volume: c.volume,
                        marketCap: c.marketCap,
                        image: c.image,
                        category: ASSET_CATEGORIES.CRYPTO,
                        currency: currency, // CoinGecko already returns in selected currency
                    }))

                case ASSET_CATEGORIES.MUTUAL_FUNDS:
                    const mfList = POPULAR_ASSETS[ASSET_CATEGORIES.MUTUAL_FUNDS] || []
                    // Filter out any entries without schemeCode
                    const validMfList = mfList.filter(m => m.schemeCode != null)
                    const mfData = await mfapiApi.getMultipleSchemes(validMfList.map(m => m.schemeCode))
                    return mfData
                        .filter(mf => mf && mf.schemeCode != null)
                        .map(mf => ({
                            symbol: String(mf.schemeCode),
                            name: mf.schemeName || 'Unknown Fund',
                            price: mf.currentNav || 0,
                            changePercent: mf.changePercent || 0,
                            category: ASSET_CATEGORIES.MUTUAL_FUNDS,
                            fundHouse: mf.fundHouse,
                            currency: 'INR', // Indian Mutual Funds are always in INR
                        }))

                case ASSET_CATEGORIES.CURRENCIES:
                    // Use Frankfurter API to get currency rates against INR
                    // We fetch with base=INR, then invert to get "X INR per 1 unit of currency"
                    const currencyList = POPULAR_ASSETS[ASSET_CATEGORIES.CURRENCIES] || []
                    const ratesData = await currencyApi.getLatestRates('INR')
                    const rates = ratesData.rates || {}
                    
                    // Also get yesterday's rates for change calculation
                    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0]
                    let yesterdayRates = {}
                    try {
                        const histData = await currencyApi.getHistoricalRates('INR', yesterday, yesterday)
                        yesterdayRates = histData.rates?.[yesterday] || {}
                    } catch (e) {
                        console.warn('Could not fetch yesterday rates:', e)
                    }
                    
                    const currencyResults = currencyList.map(c => {
                        // Rate from API: 1 INR = X units of currency (e.g., 1 INR = 0.01109 USD)
                        // We want: 1 unit of currency = Y INR (e.g., 1 USD = 90.17 INR)
                        // So we invert: Y = 1 / X
                        const ratePerInr = rates[c.symbol]
                        const price = ratePerInr ? 1 / ratePerInr : 0
                        const yesterdayRate = yesterdayRates[c.symbol]
                        const yesterdayPrice = yesterdayRate ? 1 / yesterdayRate : price
                        const change = price - yesterdayPrice
                        const changePercent = yesterdayPrice ? ((price - yesterdayPrice) / yesterdayPrice) * 100 : 0
                        
                        return {
                            symbol: c.symbol,
                            name: c.name,
                            price: price,
                            change: change,
                            changePercent: changePercent,
                            currency: 'INR',
                            category: ASSET_CATEGORIES.CURRENCIES,
                            image: c.flag, // Pass flag emoji as image
                        }
                    })
                    
                    return currencyResults.filter(c => c.price > 0)

                case ASSET_CATEGORIES.US_STOCKS:
                    // For US stocks, use Yahoo screener API for dynamic lists
                    if (stockFilter !== STOCK_FILTERS.POPULAR) {
                        // Fetch from screener (gainers, losers, most active)
                        const screenerData = await yahooApi.getScreener(stockFilter, 30)
                        return screenerData.map(q => {
                            // Generate logo URL using Google Favicon service
                            const domain = getCompanyDomain(q.symbol)
                            const logoUrl = domain 
                                ? `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
                                : null
                            
                            return {
                                symbol: q.symbol,
                                name: q.displayName || q.name,
                                price: q.price,
                                change: q.change,
                                changePercent: q.changePercent,
                                volume: q.volume,
                                marketCap: q.marketCap,
                                currency: q.currency || 'USD',
                                category: ASSET_CATEGORIES.US_STOCKS,
                                image: logoUrl,
                            }
                        })
                    }
                    // Fall through to popular stocks for POPULAR filter
                    const usSymbols = POPULAR_ASSETS[ASSET_CATEGORIES.US_STOCKS] || []
                    const usQuotes = await Promise.all(
                        usSymbols.map(s => yahooApi.getQuote(s.symbol).catch(() => null))
                    )
                    return usQuotes.filter(Boolean).map((q) => {
                        const domain = getCompanyDomain(q.symbol)
                        const logoUrl = domain 
                            ? `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
                            : null
                        const originalAsset = usSymbols.find(s => s.symbol === q.symbol)
                        return {
                            symbol: q.symbol,
                            name: originalAsset?.name || q.name,
                            price: q.price,
                            change: q.change,
                            changePercent: q.changePercent,
                            volume: q.volume,
                            marketCap: q.marketCap,
                            currency: q.currency || 'USD',
                            category: ASSET_CATEGORIES.US_STOCKS,
                            image: logoUrl,
                        }
                    })
                    
                case ASSET_CATEGORIES.INDIAN_STOCKS:
                    // For Indian stocks, use Yahoo screener API with _in suffix
                    if (indianStockFilter !== INDIAN_STOCK_FILTERS.POPULAR) {
                        // Fetch from India-specific screener
                        const indianScreenerData = await yahooApi.getScreener(indianStockFilter, 30)
                        return indianScreenerData.map(q => {
                            const cleanSymbol = q.symbol.replace('.NS', '').replace('.BO', '')
                            const domain = getIndianCompanyDomain(cleanSymbol)
                            const logoUrl = domain 
                                ? `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
                                : null
                            
                            return {
                                symbol: q.symbol,
                                name: q.displayName || q.name,
                                price: q.price,
                                change: q.change,
                                changePercent: q.changePercent,
                                volume: q.volume,
                                marketCap: q.marketCap,
                                currency: q.currency || 'INR',
                                category: ASSET_CATEGORIES.INDIAN_STOCKS,
                                image: logoUrl,
                            }
                        })
                    }
                    // Fall through to popular Indian stocks
                    const indianSymbols = POPULAR_ASSETS[ASSET_CATEGORIES.INDIAN_STOCKS] || []
                    const indianQuotes = await Promise.all(
                        indianSymbols.map(s => yahooApi.getQuote(s.symbol).catch(() => null))
                    )
                    return indianQuotes.filter(Boolean).map((q) => {
                        const cleanSymbol = q.symbol.replace('.NS', '').replace('.BO', '')
                        const domain = getIndianCompanyDomain(cleanSymbol)
                        const logoUrl = domain 
                            ? `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
                            : null
                        const originalAsset = indianSymbols.find(s => s.symbol === q.symbol)
                        return {
                            symbol: q.symbol,
                            name: originalAsset?.name || q.name,
                            price: q.price,
                            change: q.change,
                            changePercent: q.changePercent,
                            volume: q.volume,
                            marketCap: q.marketCap,
                            currency: q.currency || 'INR',
                            category: ASSET_CATEGORIES.INDIAN_STOCKS,
                            image: logoUrl,
                        }
                    })
                    
                case ASSET_CATEGORIES.ETFS:
                case ASSET_CATEGORIES.COMMODITIES:
                    const symbols = POPULAR_ASSETS[categoryId] || []
                    const quotes = await Promise.all(
                        symbols.map(s => yahooApi.getQuote(s.symbol).catch(() => null))
                    )
                    return quotes.filter(Boolean).map((q, idx) => {
                        // Generate logo/icon based on category
                        let imageOrIcon = null
                        const cleanSymbol = q.symbol.replace('.NS', '').replace('.BO', '')
                        const originalAsset = symbols.find(s => s.symbol === q.symbol)
                        
                        if (categoryId === ASSET_CATEGORIES.US_STOCKS) {
                            const domain = getCompanyDomain(cleanSymbol)
                            if (domain) {
                                imageOrIcon = `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
                            }
                        } else if (categoryId === ASSET_CATEGORIES.INDIAN_STOCKS) {
                            const domain = getIndianCompanyDomain(cleanSymbol)
                            if (domain) {
                                imageOrIcon = `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
                            }
                        } else if (categoryId === ASSET_CATEGORIES.COMMODITIES && originalAsset?.icon) {
                            // Use emoji icon for commodities
                            imageOrIcon = originalAsset.icon
                        }
                        
                        return {
                            symbol: q.symbol,
                            name: originalAsset?.name || q.name,
                            price: q.price,
                            change: q.change,
                            changePercent: q.changePercent,
                            volume: q.volume,
                            marketCap: q.marketCap,
                            currency: q.currency,
                            category: categoryId,
                            image: imageOrIcon,
                            commodityType: originalAsset?.type,
                        }
                    })

                default:
                    return []
            }
        },
        refetchInterval: 60000,
    })

    // Filter and sort
    // Use dynamic search results if available, otherwise filter from default list
    const baseAssets = (supportsDynamicSearch && dynamicSearchResults.length > 0) 
        ? dynamicSearchResults 
        : assets || []
    
    const filteredAssets = baseAssets.filter(asset =>
        asset.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        asset.symbol?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    // Apply regular sorting (Indian stock screeners already return sorted data)
    let processedAssets = [...filteredAssets]
    processedAssets = processedAssets.sort((a, b) => {
        let comparison = 0
        switch (sortBy) {
            case 'price':
                comparison = (a.price || 0) - (b.price || 0)
                break
            case 'change':
                comparison = (a.changePercent || 0) - (b.changePercent || 0)
                break
            case 'name':
            default:
                comparison = (a.name || '').localeCompare(b.name || '')
        }
        return sortOrder === 'asc' ? comparison : -comparison
    })

    const sortedAssets = processedAssets

    const toggleSort = (field) => {
        if (sortBy === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
        } else {
            setSortBy(field)
            // Default to descending for price/change (show highest first), ascending for name
            setSortOrder(field === 'name' ? 'asc' : 'desc')
        }
    }

    if (!categoryInfo) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <GlassCard className="text-center p-8">
                    <p className="text-gray-400">Category not found</p>
                </GlassCard>
            </div>
        )
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <section>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div
                            className="w-14 h-14 rounded-2xl flex items-center justify-center"
                            style={{ backgroundColor: categoryInfo.color + '20' }}
                        >
                            <div
                                className="w-10 h-10 rounded-xl flex items-center justify-center"
                                style={{ backgroundColor: categoryInfo.color + '30' }}
                            >
                                {(() => {
                                    const IconComponent = iconMap[categoryInfo.icon]
                                    if (IconComponent) {
                                        return <IconComponent className="w-6 h-6" style={{ color: categoryInfo.color }} />
                                    }
                                    return <span style={{ color: categoryInfo.color }} className="text-2xl font-bold">
                                        {categoryInfo.name.charAt(0)}
                                    </span>
                                })()}
                            </div>
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-white">
                                {categoryInfo.name}
                            </h1>
                            <p className="text-gray-400">
                                {categoryInfo.description}
                            </p>
                        </div>
                    </div>

                    {/* Search */}
                    <div className="flex items-center gap-3">
                        <div className="relative flex-1 md:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder={supportsDynamicSearch 
                                    ? `Search any ${categoryInfo.name.toLowerCase().slice(0, -1)}...`
                                    : `Filter ${categoryInfo.name.toLowerCase()}...`
                                }
                                className="glass-input pl-10 pr-10"
                            />
                            {isSearching && (
                                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-400 animate-spin" />
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Sort Controls */}
            <section>
                <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-500">Sort by:</span>
                    {['name', 'price', 'change'].map((field) => (
                        <button
                            key={field}
                            onClick={() => toggleSort(field)}
                            className={`
                flex items-center gap-1 px-3 py-1.5 rounded-lg transition-colors
                ${sortBy === field
                                    ? 'bg-white/10 text-white'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                                }
              `}
                        >
                            {field.charAt(0).toUpperCase() + field.slice(1)}
                            {sortBy === field && (
                                sortOrder === 'asc' 
                                    ? <ArrowUp className="w-3 h-3" />
                                    : <ArrowDown className="w-3 h-3" />
                            )}
                        </button>
                    ))}
                </div>
            </section>

            {/* Stock Filter Tabs - Only for US Stocks */}
            {supportsDynamicFilters && (
                <section>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            onClick={() => setStockFilter(STOCK_FILTERS.POPULAR)}
                            className={`
                                flex items-center gap-2 px-4 py-2 rounded-xl transition-all
                                ${stockFilter === STOCK_FILTERS.POPULAR
                                    ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-white border border-purple-500/30'
                                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-transparent'
                                }
                            `}
                        >
                            <Flame className="w-4 h-4" />
                            Popular
                        </button>
                        <button
                            onClick={() => setStockFilter(STOCK_FILTERS.TOP_GAINERS)}
                            className={`
                                flex items-center gap-2 px-4 py-2 rounded-xl transition-all
                                ${stockFilter === STOCK_FILTERS.TOP_GAINERS
                                    ? 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-400 border border-green-500/30'
                                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-transparent'
                                }
                            `}
                        >
                            <TrendingUp className="w-4 h-4" />
                            Top Gainers
                        </button>
                        <button
                            onClick={() => setStockFilter(STOCK_FILTERS.TOP_LOSERS)}
                            className={`
                                flex items-center gap-2 px-4 py-2 rounded-xl transition-all
                                ${stockFilter === STOCK_FILTERS.TOP_LOSERS
                                    ? 'bg-gradient-to-r from-red-500/20 to-orange-500/20 text-red-400 border border-red-500/30'
                                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-transparent'
                                }
                            `}
                        >
                            <TrendingDown className="w-4 h-4" />
                            Top Losers
                        </button>
                        <button
                            onClick={() => setStockFilter(STOCK_FILTERS.MOST_ACTIVE)}
                            className={`
                                flex items-center gap-2 px-4 py-2 rounded-xl transition-all
                                ${stockFilter === STOCK_FILTERS.MOST_ACTIVE
                                    ? 'bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-blue-400 border border-blue-500/30'
                                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-transparent'
                                }
                            `}
                        >
                            <Activity className="w-4 h-4" />
                            Most Active
                        </button>
                        <button
                            onClick={() => setStockFilter(STOCK_FILTERS.UNDERVALUED_GROWTH)}
                            className={`
                                flex items-center gap-2 px-4 py-2 rounded-xl transition-all
                                ${stockFilter === STOCK_FILTERS.UNDERVALUED_GROWTH
                                    ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-400 border border-emerald-500/30'
                                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-transparent'
                                }
                            `}
                        >
                            <Sparkles className="w-4 h-4" />
                            Undervalued Growth
                        </button>
                        <button
                            onClick={() => setStockFilter(STOCK_FILTERS.TECH_GROWTH)}
                            className={`
                                flex items-center gap-2 px-4 py-2 rounded-xl transition-all
                                ${stockFilter === STOCK_FILTERS.TECH_GROWTH
                                    ? 'bg-gradient-to-r from-violet-500/20 to-purple-500/20 text-violet-400 border border-violet-500/30'
                                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-transparent'
                                }
                            `}
                        >
                            <Cpu className="w-4 h-4" />
                            Tech Growth
                        </button>
                        <button
                            onClick={() => setStockFilter(STOCK_FILTERS.UNDERVALUED_LARGE)}
                            className={`
                                flex items-center gap-2 px-4 py-2 rounded-xl transition-all
                                ${stockFilter === STOCK_FILTERS.UNDERVALUED_LARGE
                                    ? 'bg-gradient-to-r from-amber-500/20 to-yellow-500/20 text-amber-400 border border-amber-500/30'
                                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-transparent'
                                }
                            `}
                        >
                            <Building className="w-4 h-4" />
                            Undervalued Large Caps
                        </button>
                        <button
                            onClick={() => setStockFilter(STOCK_FILTERS.SMALL_CAP_GAINERS)}
                            className={`
                                flex items-center gap-2 px-4 py-2 rounded-xl transition-all
                                ${stockFilter === STOCK_FILTERS.SMALL_CAP_GAINERS
                                    ? 'bg-gradient-to-r from-pink-500/20 to-rose-500/20 text-pink-400 border border-pink-500/30'
                                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-transparent'
                                }
                            `}
                        >
                            <Rocket className="w-4 h-4" />
                            Small Cap Gainers
                        </button>
                        <button
                            onClick={() => setStockFilter(STOCK_FILTERS.AGGRESSIVE_SMALL)}
                            className={`
                                flex items-center gap-2 px-4 py-2 rounded-xl transition-all
                                ${stockFilter === STOCK_FILTERS.AGGRESSIVE_SMALL
                                    ? 'bg-gradient-to-r from-orange-500/20 to-red-500/20 text-orange-400 border border-orange-500/30'
                                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-transparent'
                                }
                            `}
                        >
                            <Zap className="w-4 h-4" />
                            Aggressive Small Caps
                        </button>
                    </div>
                </section>
            )}

            {/* Indian Stock Filter Tabs */}
            {isIndianStocks && (
                <section>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            onClick={() => setIndianStockFilter(INDIAN_STOCK_FILTERS.POPULAR)}
                            className={`
                                flex items-center gap-2 px-4 py-2 rounded-xl transition-all
                                ${indianStockFilter === INDIAN_STOCK_FILTERS.POPULAR
                                    ? 'bg-gradient-to-r from-orange-500/20 to-amber-500/20 text-orange-400 border border-orange-500/30'
                                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-transparent'
                                }
                            `}
                        >
                            <Flame className="w-4 h-4" />
                            Popular
                        </button>
                        <button
                            onClick={() => setIndianStockFilter(INDIAN_STOCK_FILTERS.TOP_GAINERS)}
                            className={`
                                flex items-center gap-2 px-4 py-2 rounded-xl transition-all
                                ${indianStockFilter === INDIAN_STOCK_FILTERS.TOP_GAINERS
                                    ? 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-400 border border-green-500/30'
                                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-transparent'
                                }
                            `}
                        >
                            <TrendingUp className="w-4 h-4" />
                            Top Gainers
                        </button>
                        <button
                            onClick={() => setIndianStockFilter(INDIAN_STOCK_FILTERS.TOP_LOSERS)}
                            className={`
                                flex items-center gap-2 px-4 py-2 rounded-xl transition-all
                                ${indianStockFilter === INDIAN_STOCK_FILTERS.TOP_LOSERS
                                    ? 'bg-gradient-to-r from-red-500/20 to-orange-500/20 text-red-400 border border-red-500/30'
                                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-transparent'
                                }
                            `}
                        >
                            <TrendingDown className="w-4 h-4" />
                            Top Losers
                        </button>
                        <button
                            onClick={() => setIndianStockFilter(INDIAN_STOCK_FILTERS.MOST_ACTIVE)}
                            className={`
                                flex items-center gap-2 px-4 py-2 rounded-xl transition-all
                                ${indianStockFilter === INDIAN_STOCK_FILTERS.MOST_ACTIVE
                                    ? 'bg-gradient-to-r from-blue-500/20 to-indigo-500/20 text-blue-400 border border-blue-500/30'
                                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-transparent'
                                }
                            `}
                        >
                            <Activity className="w-4 h-4" />
                            Most Active
                        </button>
                    </div>
                </section>
            )}

            {/* Assets Grid */}
            <section>
                {/* Show search results header if showing dynamic search results */}
                {supportsDynamicSearch && dynamicSearchResults.length > 0 && (
                    <div className="mb-4 flex items-center justify-between">
                        <p className="text-sm text-gray-400">
                            Showing {dynamicSearchResults.length} search results for "{searchQuery}"
                        </p>
                        <button
                            onClick={() => {
                                setSearchQuery('')
                                setDynamicSearchResults([])
                            }}
                            className="text-xs text-indigo-400 hover:text-indigo-300"
                        >
                            Clear search
                        </button>
                    </div>
                )}
                
                {isLoading ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Array.from({ length: 12 }).map((_, i) => (
                            <SkeletonAssetCard key={i} />
                        ))}
                    </div>
                ) : error ? (
                    <GlassCard className="text-center p-8">
                        <p className="text-red-400">Error loading data</p>
                        <p className="text-sm text-gray-500 mt-1">{error.message}</p>
                    </GlassCard>
                ) : sortedAssets.length === 0 ? (
                    <GlassCard className="text-center p-8">
                        <p className="text-gray-400">No assets found</p>
                        {searchQuery && (
                            <p className="text-sm text-gray-500 mt-1">
                                Try a different search term
                            </p>
                        )}
                    </GlassCard>
                ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {sortedAssets.map((asset, index) => {
                            // Convert price if needed (USD -> INR)
                            const needsConversion = isUsdCategory && currency === 'INR' && asset.currency === 'USD'
                            const displayPrice = needsConversion ? asset.price * usdInrRate : asset.price
                            const displayChange = needsConversion ? (asset.change || 0) * usdInrRate : asset.change
                            const displayCurrency = needsConversion ? 'INR' : asset.currency

                            return (
                                <motion.div
                                    key={asset.symbol}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: Math.min(index * 0.03, 0.5) }}
                                >
                                    <AssetCard
                                        symbol={asset.symbol}
                                        name={asset.name}
                                        price={displayPrice}
                                        change={displayChange}
                                        changePercent={asset.changePercent}
                                        currency={displayCurrency}
                                        category={asset.category}
                                        image={asset.image}
                                    />
                                </motion.div>
                            )
                        })}
                    </div>
                )}
            </section>
        </div>
    )
}
