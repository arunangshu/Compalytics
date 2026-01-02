import yahooApi from './api/yahoo'
import finnhubApi from './api/finnhub'
import coingeckoApi from './api/coingecko'
import mfapiApi from './api/mfapi'
import currencyApi from './api/currency'
import newsapiApi from './api/newsapi'
import { ASSET_CATEGORIES, TIMEFRAMES, POPULAR_ASSETS } from '../utils/constants'
import { useAppStore } from '../store/appStore'

/**
 * Unified Data Service
 * Routes requests to appropriate APIs based on asset type
 * Handles currency conversion and compare calculations
 */

// Map US stock symbols to company domains for logo fetching
const US_COMPANY_DOMAINS = {
    'AAPL': 'apple.com', 'MSFT': 'microsoft.com', 'GOOGL': 'google.com', 'GOOG': 'google.com',
    'AMZN': 'amazon.com', 'META': 'meta.com', 'TSLA': 'tesla.com', 'NVDA': 'nvidia.com',
    'JPM': 'jpmorganchase.com', 'V': 'visa.com', 'MA': 'mastercard.com', 'DIS': 'disney.com',
    'NFLX': 'netflix.com', 'PYPL': 'paypal.com', 'INTC': 'intel.com', 'AMD': 'amd.com',
    'CRM': 'salesforce.com', 'ORCL': 'oracle.com', 'IBM': 'ibm.com', 'CSCO': 'cisco.com',
    'ADBE': 'adobe.com', 'QCOM': 'qualcomm.com', 'TXN': 'ti.com', 'AVGO': 'broadcom.com',
    'COST': 'costco.com', 'WMT': 'walmart.com', 'HD': 'homedepot.com', 'NKE': 'nike.com',
    'MCD': 'mcdonalds.com', 'SBUX': 'starbucks.com', 'KO': 'coca-cola.com', 'PEP': 'pepsico.com',
    'BA': 'boeing.com', 'CAT': 'caterpillar.com', 'GE': 'ge.com', 'XOM': 'exxonmobil.com',
    'CVX': 'chevron.com', 'JNJ': 'jnj.com', 'PFE': 'pfizer.com', 'MRK': 'merck.com',
    'UNH': 'unitedhealthgroup.com', 'WFC': 'wellsfargo.com', 'BAC': 'bankofamerica.com',
    'GS': 'goldmansachs.com', 'MS': 'morganstanley.com', 'AXP': 'americanexpress.com',
    'T': 'att.com', 'VZ': 'verizon.com', 'CMCSA': 'comcast.com', 'TMUS': 't-mobile.com',
    'UBER': 'uber.com', 'LYFT': 'lyft.com', 'ABNB': 'airbnb.com', 'SQ': 'squareup.com',
    'SHOP': 'shopify.com', 'ZM': 'zoom.us', 'ROKU': 'roku.com', 'SNAP': 'snap.com',
    'PINS': 'pinterest.com', 'TWTR': 'twitter.com', 'SPOT': 'spotify.com', 'DOCU': 'docusign.com',
}

// Map Indian stock symbols to company domains
const INDIAN_COMPANY_DOMAINS = {
    'RELIANCE': 'ril.com', 'TCS': 'tcs.com', 'HDFCBANK': 'hdfcbank.com', 'INFY': 'infosys.com',
    'ICICIBANK': 'icicibank.com', 'HINDUNILVR': 'hul.co.in', 'SBIN': 'sbi.co.in',
    'BHARTIARTL': 'airtel.in', 'ITC': 'itcportal.com', 'KOTAKBANK': 'kotak.com',
    'LT': 'larsentoubro.com', 'AXISBANK': 'axisbank.com', 'WIPRO': 'wipro.com',
    'HCLTECH': 'hcltech.com', 'MARUTI': 'marutisuzuki.com', 'TATAMOTORS': 'tatamotors.com',
    'TATASTEEL': 'tatasteel.com', 'SUNPHARMA': 'sunpharma.com', 'BAJFINANCE': 'bajajfinserv.in',
    'TECHM': 'techmahindra.com', 'ASIANPAINT': 'asianpaints.com', 'TITAN': 'titan.co.in',
}

// ETF domains for icons
const ETF_DOMAINS = {
    'SPY': 'ssga.com', 'QQQ': 'invesco.com', 'VTI': 'vanguard.com', 'VOO': 'vanguard.com',
    'IVV': 'ishares.com', 'IWM': 'ishares.com', 'EEM': 'ishares.com', 'VWO': 'vanguard.com',
    'GLD': 'ssga.com', 'SLV': 'ishares.com', 'USO': 'uscfinvestments.com', 'XLF': 'ssga.com',
    'XLK': 'ssga.com', 'XLE': 'ssga.com', 'XLV': 'ssga.com', 'ARKK': 'ark-invest.com',
    'VNQ': 'vanguard.com', 'BND': 'vanguard.com', 'TLT': 'ishares.com', 'DIA': 'ssga.com',
}

/**
 * Get icon/image URL for an asset
 * Returns flag emoji for currencies, icon emoji for commodities, or URL for stocks
 */
export function getAssetImage(symbol, category) {
    if (!symbol) return null
    const cleanSymbol = symbol?.replace('.NS', '').replace('.BO', '').replace('=F', '') || ''
    
    // Check cache first
    try {
        const cached = useAppStore.getState().getIcon(`${category}:${cleanSymbol}`)
        if (cached) return cached
    } catch (e) {}
    
    let result = null
    
    switch (category) {
        case ASSET_CATEGORIES.US_STOCKS:
            const usDomain = US_COMPANY_DOMAINS[cleanSymbol]
            result = usDomain ? `https://www.google.com/s2/favicons?domain=${usDomain}&sz=128` : null
            break
            
        case ASSET_CATEGORIES.INDIAN_STOCKS:
            const inDomain = INDIAN_COMPANY_DOMAINS[cleanSymbol]
            result = inDomain ? `https://www.google.com/s2/favicons?domain=${inDomain}&sz=128` : null
            break
            
        case ASSET_CATEGORIES.ETFS:
            const etfClean = cleanSymbol.replace('.NS', '')
            const etfDomain = ETF_DOMAINS[etfClean]
            result = etfDomain ? `https://www.google.com/s2/favicons?domain=${etfDomain}&sz=128` : null
            break
            
        case ASSET_CATEGORIES.COMMODITIES:
            const commodities = POPULAR_ASSETS[ASSET_CATEGORIES.COMMODITIES] || []
            const commodity = commodities.find(c => c.symbol === symbol || c.symbol.replace('=F', '') === cleanSymbol)
            result = commodity?.icon || null
            break
            
        case ASSET_CATEGORIES.CURRENCIES:
            const currencies = POPULAR_ASSETS[ASSET_CATEGORIES.CURRENCIES] || []
            const currency = currencies.find(c => c.symbol === cleanSymbol || c.symbol === symbol)
            result = currency?.flag || null
            break
            
        default:
            result = null
    }
    
    // Cache the result
    if (result) {
        try {
            useAppStore.getState().setIcon(`${category}:${cleanSymbol}`, result)
        } catch (e) {}
    }
    
    return result
}

// Helper to update API status in store
function updateApiStatus(service, usingFallback, error = null) {
    try {
        const { setApiStatus } = useAppStore.getState()
        setApiStatus(service, { usingFallback, lastError: error?.message || null })
    } catch (e) {
        // Store may not be available during SSR
    }
}

// Cache for USD/INR rate
let cachedUsdInrRate = 90.0
let lastRateFetch = 0
let usingFallbackRate = false
const RATE_CACHE_TTL = 5 * 60 * 1000 // 5 minutes

// Cache for USD/INR historical data
const usdInrHistoryCache = new Map()
const HISTORY_CACHE_TTL = 5 * 60 * 1000 // 5 minutes

/**
 * Get current USD to INR rate
 */
export async function getUsdInrRate() {
    if (Date.now() - lastRateFetch < RATE_CACHE_TTL && !usingFallbackRate) {
        return cachedUsdInrRate
    }

    try {
        const rate = await currencyApi.getUsdInrRate()
        cachedUsdInrRate = rate
        lastRateFetch = Date.now()
        usingFallbackRate = false
        updateApiStatus('exchangeRate', false)
        return cachedUsdInrRate
    } catch (error) {
        console.error('Error fetching USD/INR rate:', error)
        usingFallbackRate = true
        updateApiStatus('exchangeRate', true, error)
        return cachedUsdInrRate
    }
}

/**
 * Get USD/INR historical data from Yahoo Finance
 * Uses the forex pair USDINR=X with matching timeframe for accurate conversion
 */
async function getUsdInrHistory(timeframe) {
    const cacheKey = `usdinr_${timeframe}`
    const cached = usdInrHistoryCache.get(cacheKey)
    
    if (cached && Date.now() - cached.timestamp < HISTORY_CACHE_TTL) {
        return cached.data
    }
    
    try {
        // Get matching interval/period from TIMEFRAMES
        const tf = TIMEFRAMES[timeframe] || TIMEFRAMES['1M']
        const history = await yahooApi.getHistory('USDINR=X', tf.period, tf.interval)
        
        // Create a map of timestamp -> rate for quick lookup
        const ratesMap = new Map()
        if (history?.data) {
            history.data.forEach(d => {
                if (d.close) {
                    ratesMap.set(d.time, d.close)
                }
            })
        }
        
        // Cache the result
        usdInrHistoryCache.set(cacheKey, {
            data: ratesMap,
            timestamp: Date.now()
        })
        
        return ratesMap
    } catch (error) {
        console.error('Error fetching USD/INR history from Yahoo:', error)
        return new Map()
    }
}

/**
 * Check if using fallback exchange rate
 */
export function isUsingFallbackRate() {
    return usingFallbackRate
}

/**
 * Convert USD price to INR
 */
export async function convertToInr(usdValue) {
    const rate = await getUsdInrRate()
    return usdValue * rate
}

/**
 * Detect asset category from symbol/identifier
 */
export function detectAssetCategory(symbol) {
    if (!symbol) return null

    if (symbol.endsWith('.NS') || symbol.endsWith('.BO')) {
        return ASSET_CATEGORIES.INDIAN_STOCKS
    }

    if (symbol.includes('=F')) {
        return ASSET_CATEGORIES.COMMODITIES
    }

    if (typeof symbol === 'number' || /^\d+$/.test(symbol)) {
        return ASSET_CATEGORIES.MUTUAL_FUNDS
    }

    // Check for crypto IDs (typically lowercase with hyphens)
    if (/^[a-z0-9-]+$/.test(symbol) && symbol.includes('-') ||
        ['bitcoin', 'ethereum', 'tether', 'binancecoin', 'solana', 'ripple', 'cardano', 'dogecoin', 'polkadot'].includes(symbol.toLowerCase())) {
        return ASSET_CATEGORIES.CRYPTO
    }

    // Default to US stocks for uppercase symbols
    if (/^[A-Z]+$/.test(symbol) || /^[A-Z]+-[A-Z]$/.test(symbol)) {
        return ASSET_CATEGORIES.US_STOCKS
    }

    return null
}

/**
 * Get quote for any asset
 */
export async function getQuote(symbol, category = null) {
    const detectedCategory = category || detectAssetCategory(symbol)

    switch (detectedCategory) {
        case ASSET_CATEGORIES.INDIAN_STOCKS:
        case ASSET_CATEGORIES.ETFS:
        case ASSET_CATEGORIES.COMMODITIES:
            try {
                const result = await yahooApi.getQuote(symbol)
                updateApiStatus('yahoo', false)
                return {
                    ...result,
                    image: getAssetImage(symbol, detectedCategory),
                }
            } catch (error) {
                updateApiStatus('yahoo', true, error)
                throw error
            }

        case ASSET_CATEGORIES.US_STOCKS:
            try {
                // Try Finnhub first for real-time data
                const finnhubQuote = await finnhubApi.getQuote(symbol)
                updateApiStatus('finnhub', false)
                // Get name from Yahoo
                const yahooQuote = await yahooApi.getQuote(symbol).catch(() => null)
                return {
                    ...finnhubQuote,
                    name: yahooQuote?.name || symbol,
                    currency: 'USD',
                    image: getAssetImage(symbol, ASSET_CATEGORIES.US_STOCKS),
                }
            } catch (finnhubError) {
                // Fallback to Yahoo
                updateApiStatus('finnhub', true, finnhubError)
                try {
                    const result = await yahooApi.getQuote(symbol)
                    updateApiStatus('yahoo', false)
                    return {
                        ...result,
                        image: getAssetImage(symbol, ASSET_CATEGORIES.US_STOCKS),
                    }
                } catch (yahooError) {
                    updateApiStatus('yahoo', true, yahooError)
                    throw yahooError
                }
            }

        case ASSET_CATEGORIES.CRYPTO:
            try {
                const coinData = await coingeckoApi.getCoinDetails(symbol)
                if (!coinData) {
                    throw new Error(`No data found for crypto: ${symbol}`)
                }
                updateApiStatus('coingecko', false)
                return {
                    symbol: coinData.symbol,
                    name: coinData.name,
                    price: coinData.price?.usd || coinData.price || 0,
                    change: (coinData.price?.usd || coinData.price || 0) * ((coinData.change24h || 0) / 100),
                    changePercent: coinData.change24h || 0,
                    dayHigh: coinData.high24h?.usd || coinData.high24h || 0,
                    dayLow: coinData.low24h?.usd || coinData.low24h || 0,
                    marketCap: coinData.marketCap?.usd || coinData.marketCap || 0,
                    volume: coinData.volume?.usd || coinData.volume || 0,
                    currency: 'USD',
                    image: coinData.image,
                }
            } catch (error) {
                updateApiStatus('coingecko', true, error)
                throw error
            }

        case ASSET_CATEGORIES.MUTUAL_FUNDS:
            const mfData = await mfapiApi.getSchemeDetails(symbol)
            return {
                symbol: mfData.schemeCode,
                name: mfData.schemeName,
                price: mfData.currentNav,
                change: mfData.change,
                changePercent: mfData.changePercent,
                currency: 'INR',
                fundHouse: mfData.fundHouse,
                category: mfData.schemeCategory,
            }

        case ASSET_CATEGORIES.CURRENCIES:
            try {
                // For currencies, we show the rate against INR
                // symbol is the currency code like 'USD', 'EUR', etc.
                const ratesData = await currencyApi.getLatestRates('INR')
                const rates = ratesData.rates || {}
                
                // Rate is how many units of currency per 1 INR
                // We want to show how many INR per 1 unit of currency
                const ratePerInr = rates[symbol]
                if (!ratePerInr) {
                    throw new Error(`Currency rate not found for ${symbol}`)
                }
                const price = 1 / ratePerInr
                
                // Get yesterday's rate for change calculation
                const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0]
                let yesterdayPrice = price
                try {
                    const histData = await currencyApi.getHistoricalRates('INR', yesterday, yesterday)
                    const yesterdayRate = histData.rates?.[yesterday]?.[symbol]
                    if (yesterdayRate) {
                        yesterdayPrice = 1 / yesterdayRate
                    }
                } catch (e) {
                    console.warn('Could not fetch yesterday rate:', e)
                }
                
                const change = price - yesterdayPrice
                const changePercent = yesterdayPrice ? ((price - yesterdayPrice) / yesterdayPrice) * 100 : 0
                
                return {
                    symbol: symbol,
                    name: `${symbol} / INR`,
                    price: price,
                    change: change,
                    changePercent: changePercent,
                    currency: 'INR',
                    previousClose: yesterdayPrice,
                    image: getAssetImage(symbol, ASSET_CATEGORIES.CURRENCIES),
                }
            } catch (error) {
                updateApiStatus('exchangeRate', true, error)
                throw error
            }

        default:
            throw new Error(`Unknown asset category for symbol: ${symbol}. Category: ${detectedCategory || 'not detected'}`)
    }
}

/**
 * Get historical data for any asset
 */
export async function getHistory(symbol, timeframe = '1M', category = null) {
    const detectedCategory = category || detectAssetCategory(symbol)
    const tf = TIMEFRAMES[timeframe] || TIMEFRAMES['1M']

    switch (detectedCategory) {
        case ASSET_CATEGORIES.INDIAN_STOCKS:
        case ASSET_CATEGORIES.US_STOCKS:
        case ASSET_CATEGORIES.ETFS:
        case ASSET_CATEGORIES.COMMODITIES:
            const yahooData = await yahooApi.getHistory(symbol, tf.period, tf.interval)
            return {
                symbol,
                currency: yahooData.currency,
                data: yahooData.data,
            }

        case ASSET_CATEGORIES.CRYPTO:
            const cryptoData = await coingeckoApi.getOHLC(symbol, 'usd', tf.days || 30)
            return {
                symbol,
                currency: 'USD',
                data: cryptoData,
            }

        case ASSET_CATEGORIES.MUTUAL_FUNDS:
            const mfData = await mfapiApi.getChartData(symbol, tf.days || 365)
            return {
                symbol,
                currency: 'INR',
                data: mfData.map(d => ({
                    time: d.time,
                    open: d.value,
                    high: d.value,
                    low: d.value,
                    close: d.value,
                })),
            }

        case ASSET_CATEGORIES.CURRENCIES:
            // For currencies, use Yahoo Finance with the forex pair format
            // e.g., USD -> USDINR=X
            try {
                const forexSymbol = `${symbol}INR=X`
                const forexData = await yahooApi.getHistory(forexSymbol, tf.period, tf.interval)
                return {
                    symbol,
                    currency: 'INR',
                    data: forexData.data,
                }
            } catch (yahooError) {
                console.warn('Yahoo forex failed, falling back to Frankfurter:', yahooError)
                // Fallback to Frankfurter for daily data
                const days = tf.days || 30
                const endDate = new Date().toISOString().split('T')[0]
                const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
                
                try {
                    const histData = await currencyApi.getHistoricalRates('INR', startDate, endDate, symbol)
                    const rates = histData.rates || {}
                    
                    const data = Object.entries(rates)
                        .map(([date, currencies]) => {
                            const ratePerInr = currencies[symbol]
                            const price = ratePerInr ? 1 / ratePerInr : 0
                            return {
                                time: new Date(date).getTime() / 1000,
                                value: price,
                                close: price,
                                open: price,
                                high: price,
                                low: price,
                            }
                        })
                        .filter(d => d.value > 0)
                        .sort((a, b) => a.time - b.time)
                    
                    return {
                        symbol,
                        currency: 'INR',
                        data,
                    }
                } catch (frankfurterError) {
                    throw new Error(`Failed to fetch currency history for ${symbol}: ${frankfurterError.message}`)
                }
            }

        default:
            throw new Error(`Unknown asset category for symbol: ${symbol}. Category: ${detectedCategory || 'not detected'}`)
    }
}

/**
 * Search across all asset types
 */
export async function searchAll(query) {
    if (!query || query.length < 2) return []

    const results = []

    try {
        // Search Yahoo Finance (stocks, ETFs, commodities)
        const yahooResults = await yahooApi.searchSymbols(query)
        results.push(...yahooResults.map(r => {
            const category = r.symbol.endsWith('.NS') || r.symbol.endsWith('.BO')
                ? ASSET_CATEGORIES.INDIAN_STOCKS
                : r.type === 'ETF'
                    ? ASSET_CATEGORIES.ETFS
                    : ASSET_CATEGORIES.US_STOCKS
            return {
                ...r,
                category,
                image: getAssetImage(r.symbol, category),
            }
        }))
    } catch (e) {
        console.error('Yahoo search error:', e)
    }

    try {
        // Search CoinGecko (crypto)
        const cryptoResults = await coingeckoApi.searchCoins(query)
        results.push(...cryptoResults.map(r => ({
            symbol: r.id,
            name: r.name,
            image: r.image,
            category: ASSET_CATEGORIES.CRYPTO,
        })))
    } catch (e) {
        console.error('CoinGecko search error:', e)
    }

    try {
        // Search mutual funds
        const mfResults = await mfapiApi.searchSchemes(query)
        results.push(...mfResults.slice(0, 5).map(r => ({
            symbol: r.schemeCode.toString(),
            name: r.name,
            category: ASSET_CATEGORIES.MUTUAL_FUNDS,
        })))
    } catch (e) {
        console.error('MFapi search error:', e)
    }

    return results.slice(0, 20)
}

/**
 * Merge two arrays alternately
 */
function mergeAlternate(arr1, arr2) {
    const result = []
    const maxLen = Math.max(arr1.length, arr2.length)
    for (let i = 0; i < maxLen; i++) {
        if (i < arr1.length) result.push(arr1[i])
        if (i < arr2.length) result.push(arr2[i])
    }
    return result
}

/**
 * Get asset name for news search
 */
async function getAssetNameForNews(symbol, category) {
    try {
        switch (category) {
            case ASSET_CATEGORIES.US_STOCKS:
            case ASSET_CATEGORIES.INDIAN_STOCKS:
            case ASSET_CATEGORIES.ETFS:
            case ASSET_CATEGORIES.COMMODITIES: {
                const quote = await yahooApi.getQuote(symbol).catch(() => null)
                return quote?.name || symbol
            }
            case ASSET_CATEGORIES.CRYPTO: {
                const coinData = await coingeckoApi.getCoinData(symbol).catch(() => null)
                return coinData?.name || symbol
            }
            case ASSET_CATEGORIES.MUTUAL_FUNDS: {
                const mfData = await mfapiApi.getScheme(symbol).catch(() => null)
                return mfData?.schemeName || symbol
            }
            default:
                return symbol
        }
    } catch (error) {
        console.error('Error getting asset name:', error)
        return symbol
    }
}

/**
 * Get news for an asset
 * Fetches from both Finnhub and NewsAPI, merges results alternately
 */
export async function getNews(symbol, category = null) {
    const detectedCategory = category || detectAssetCategory(symbol)
    
    // Get the actual asset name for search
    const assetName = await getAssetNameForNews(symbol, detectedCategory)
    
    // Fetch from both sources in parallel
    let finnhubNews = []
    let newsapiNews = []
    let finnhubError = null
    let newsapiError = null
    
    try {
        switch (detectedCategory) {
            case ASSET_CATEGORIES.US_STOCKS:
            case ASSET_CATEGORIES.INDIAN_STOCKS:
                // Fetch from both sources using asset name
                [finnhubNews, newsapiNews] = await Promise.all([
                    finnhubApi.getNews(symbol.replace('.NS', '').replace('.BO', '')).catch(e => { finnhubError = e; return [] }),
                    newsapiApi.searchNews(assetName).catch(e => { newsapiError = e; return [] }),
                ])
                break

            case ASSET_CATEGORIES.CRYPTO:
                // For crypto, use market news from Finnhub and search by name in NewsAPI
                [finnhubNews, newsapiNews] = await Promise.all([
                    finnhubApi.getMarketNews('crypto').catch(e => { finnhubError = e; return [] }),
                    newsapiApi.searchNews(assetName + ' cryptocurrency').catch(e => { newsapiError = e; return [] }),
                ])
                break

            default:
                // General market news
                [finnhubNews, newsapiNews] = await Promise.all([
                    finnhubApi.getMarketNews('general').catch(e => { finnhubError = e; return [] }),
                    newsapiApi.getTopHeadlines('business').catch(e => { newsapiError = e; return [] }),
                ])
        }
        
        // Track API status
        if (finnhubError) {
            updateApiStatus('finnhub', true, finnhubError)
        } else if (finnhubNews.length > 0) {
            updateApiStatus('finnhub', false)
        }
        
        if (newsapiError) {
            updateApiStatus('newsapi', true, newsapiError)
        } else if (newsapiNews.length > 0) {
            updateApiStatus('newsapi', false)
        }
        
    } catch (error) {
        console.error('Error fetching news:', error)
    }
    
    // Add provider tag to Finnhub results
    finnhubNews = finnhubNews.map(article => ({ ...article, provider: 'finnhub' }))
    
    // Merge alternately and limit to 20 results
    return mergeAlternate(finnhubNews, newsapiNews).slice(0, 20)
}

/**
 * Compare two assets - calculate price of A in terms of B
 */
export async function compareAssets(assetA, assetB, timeframe = '1M') {
    // Check if we need currency conversion (one USD, one INR)
    const isAUsd = [ASSET_CATEGORIES.US_STOCKS, ASSET_CATEGORIES.CRYPTO, ASSET_CATEGORIES.COMMODITIES].includes(assetA.category)
    const isBUsd = [ASSET_CATEGORIES.US_STOCKS, ASSET_CATEGORIES.CRYPTO, ASSET_CATEGORIES.COMMODITIES].includes(assetB.category)
    const needsCurrencyConversion = isAUsd !== isBUsd
    
    // Get historical data for both assets
    const [historyA, historyB] = await Promise.all([
        getHistory(assetA.symbol, timeframe, assetA.category),
        getHistory(assetB.symbol, timeframe, assetB.category),
    ])
    
    // Get USD/INR historical rates if needed
    let usdInrRatesMap = new Map()
    if (needsCurrencyConversion) {
        usdInrRatesMap = await getUsdInrHistory(timeframe)
    }
    
    // Get current USD/INR rate for current price display
    const currentUsdInrRate = needsCurrencyConversion ? await getUsdInrRate() : 1

    // Need to align timestamps
    const dataA = historyA.data || []
    const dataB = historyB.data || []

    if (dataA.length === 0 || dataB.length === 0) {
        throw new Error('Insufficient data for comparison')
    }

    // Create a map of Asset B data by timestamp
    const bDataMap = new Map()
    dataB.forEach(d => {
        bDataMap.set(d.time, d)
    })

    // Check if we have OHLC data in both datasets
    const hasOHLC = dataA[0]?.open !== undefined && dataB[0]?.open !== undefined
    
    // Helper to get USD/INR rate for a timestamp
    const getRate = (time) => {
        if (!needsCurrencyConversion) return 1
        // Find nearest rate
        let rate = usdInrRatesMap.get(time)
        if (!rate) {
            // Find nearest timestamp
            let nearestTime = null
            let minDiff = Infinity
            for (const [t] of usdInrRatesMap) {
                const diff = Math.abs(t - time)
                if (diff < minDiff) {
                    minDiff = diff
                    nearestTime = t
                }
            }
            rate = nearestTime ? usdInrRatesMap.get(nearestTime) : currentUsdInrRate
        }
        return rate || currentUsdInrRate
    }
    
    // Normalize price to INR (if USD, multiply by rate)
    const normalizeA = (price, time) => isAUsd ? price * getRate(time) : price
    const normalizeB = (price, time) => isBUsd ? price * getRate(time) : price

    // Calculate ratio for each point in A
    const comparisonData = dataA
        .map(d => {
            const dataPointB = bDataMap.get(d.time)

            // If exact timestamp doesn't match, find nearest
            if (!dataPointB) {
                const nearestB = findNearestDataPoint(d.time, dataB)
                if (!nearestB) return null
                
                const priceA = normalizeA(d.close || d.value, d.time)
                const priceB = normalizeB(nearestB.close || nearestB.value, d.time)
                
                return {
                    time: d.time,
                    value: priceA / priceB,
                    close: priceA / priceB,
                }
            }

            // Calculate OHLC ratios if available
            if (hasOHLC && d.open && d.high && d.low && d.close && 
                dataPointB.open && dataPointB.high && dataPointB.low && dataPointB.close) {
                const rate = getRate(d.time)
                const aOpen = normalizeA(d.open, d.time)
                const aHigh = normalizeA(d.high, d.time)
                const aLow = normalizeA(d.low, d.time)
                const aClose = normalizeA(d.close, d.time)
                const bOpen = normalizeB(dataPointB.open, d.time)
                const bHigh = normalizeB(dataPointB.high, d.time)
                const bLow = normalizeB(dataPointB.low, d.time)
                const bClose = normalizeB(dataPointB.close, d.time)
                
                return {
                    time: d.time,
                    open: aOpen / bOpen,
                    high: aHigh / bLow,  // A's high / B's low = highest ratio
                    low: aLow / bHigh,   // A's low / B's high = lowest ratio
                    close: aClose / bClose,
                    value: aClose / bClose,
                }
            }

            // Fallback to simple ratio
            const priceA = normalizeA(d.close || d.value, d.time)
            const priceB = normalizeB(dataPointB.close || dataPointB.value, d.time)
            
            return {
                time: d.time,
                value: priceA / priceB,
                close: priceA / priceB,
            }
        })
        .filter(Boolean)

    // Get current prices for display
    const [quoteA, quoteB] = await Promise.all([
        getQuote(assetA.symbol, assetA.category),
        getQuote(assetB.symbol, assetB.category),
    ])

    // Normalize current prices for ratio calculation
    const normalizedPriceA = isAUsd ? quoteA.price * currentUsdInrRate : quoteA.price
    const normalizedPriceB = isBUsd ? quoteB.price * currentUsdInrRate : quoteB.price
    const currentRatio = normalizedPriceA / normalizedPriceB

    return {
        assetA: quoteA,
        assetB: quoteB,
        currentRatio,
        data: comparisonData,
        unit: assetB.symbol,
        hasOHLC,
        currencyNormalized: needsCurrencyConversion,
    }
}

/**
 * Find nearest data point in an array for a given timestamp
 */
function findNearestDataPoint(targetTime, data) {
    let nearest = null
    let minDiff = Infinity

    for (const d of data) {
        const diff = Math.abs(d.time - targetTime)
        if (diff < minDiff) {
            minDiff = diff
            nearest = d
        }
    }

    // Only return if within 1 day (86400 seconds)
    return minDiff <= 86400 ? nearest : null
}

/**
 * Convert historical data to INR using historical exchange rates
 * Uses Yahoo Finance USDINR=X data with matching timeframe for accurate intraday conversion
 * @param {Object} historyData - The historical price data to convert
 * @param {string} timeframe - The timeframe (1D, 7D, 1M, etc.) to match USD/INR granularity
 */
export async function convertHistoryToInr(historyData, timeframe = '1M') {
    if (!historyData || !historyData.data || historyData.data.length === 0) {
        return { currency: 'INR', data: [] }
    }

    try {
        // Get USD/INR historical data with matching timeframe from Yahoo Finance
        const usdInrRates = await getUsdInrHistory(timeframe)
        
        // Get current rate as fallback
        const currentRate = await getUsdInrRate()
        
        // Helper function to find the nearest USD/INR rate for a given timestamp
        const getRateForTimestamp = (timestamp) => {
            // Exact match
            if (usdInrRates.has(timestamp)) {
                return usdInrRates.get(timestamp)
            }
            
            // Find nearest timestamp within the rates data
            let nearestRate = currentRate
            let minDiff = Infinity
            
            for (const [rateTime, rate] of usdInrRates) {
                const diff = Math.abs(timestamp - rateTime)
                if (diff < minDiff) {
                    minDiff = diff
                    nearestRate = rate
                }
            }
            
            // Only use nearest if within reasonable range (4 hours for intraday, 2 days for daily)
            const maxDiff = timeframe === '1D' ? 4 * 3600 : timeframe === '7D' ? 2 * 3600 : 2 * 86400
            return minDiff <= maxDiff ? nearestRate : currentRate
        }
        
        // Convert each data point using the appropriate historical rate
        return {
            ...historyData,
            currency: 'INR',
            data: historyData.data.map(d => {
                const rate = getRateForTimestamp(d.time)
                return {
                    ...d,
                    open: d.open ? d.open * rate : undefined,
                    high: d.high ? d.high * rate : undefined,
                    low: d.low ? d.low * rate : undefined,
                    close: d.close ? d.close * rate : undefined,
                    value: d.value ? d.value * rate : undefined,
                }
            }),
        }
    } catch (error) {
        console.error('Error converting history to INR with historical rates:', error)
        // Fallback to current rate if historical rates fail
        const rate = await getUsdInrRate()
        updateApiStatus('exchangeRate', true, error)
        
        return {
            ...historyData,
            currency: 'INR',
            data: historyData.data.map(d => ({
                ...d,
                open: d.open ? d.open * rate : undefined,
                high: d.high ? d.high * rate : undefined,
                low: d.low ? d.low * rate : undefined,
                close: d.close ? d.close * rate : undefined,
                value: d.value ? d.value * rate : undefined,
            })),
        }
    }
}

export default {
    getUsdInrRate,
    convertToInr,
    detectAssetCategory,
    getAssetImage,
    getQuote,
    getHistory,
    searchAll,
    getNews,
    compareAssets,
    convertHistoryToInr,
}
