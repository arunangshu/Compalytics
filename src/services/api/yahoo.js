import axios from 'axios'

const YAHOO_BASE = '/api/yahoo'

/**
 * Yahoo Finance API Service
 * Used for: Indian Stocks, US Stocks (fallback), ETFs, Commodities
 */

/**
 * Get real-time quote for a symbol
 */
export async function getQuote(symbol) {
    try {
        const response = await axios.get(`${YAHOO_BASE}/v8/finance/chart/${symbol}`, {
            params: {
                interval: '1m',
                range: '1d',
            },
        })

        const result = response.data?.chart?.result?.[0]
        if (!result) throw new Error('No data found')

        const meta = result.meta
        const quote = result.indicators?.quote?.[0]
        const timestamps = result.timestamp || []

        // Get latest values
        const latestIndex = quote?.close?.length - 1 || 0
        const currentPrice = meta.regularMarketPrice || quote?.close?.[latestIndex]
        const previousClose = meta.previousClose || meta.chartPreviousClose

        return {
            symbol: meta.symbol,
            name: meta.shortName || meta.longName || symbol,
            price: currentPrice,
            previousClose,
            change: currentPrice - previousClose,
            changePercent: ((currentPrice - previousClose) / previousClose) * 100,
            dayHigh: meta.regularMarketDayHigh,
            dayLow: meta.regularMarketDayLow,
            volume: meta.regularMarketVolume,
            marketCap: meta.marketCap,
            currency: meta.currency || 'USD',
            exchange: meta.exchangeName,
            marketState: meta.marketState,
            timestamp: Date.now(),
        }
    } catch (error) {
        console.error(`Error fetching quote for ${symbol}:`, error)
        throw error
    }
}

/**
 * Get historical chart data
 */
export async function getHistory(symbol, period = '1mo', interval = '1d') {
    try {
        const response = await axios.get(`${YAHOO_BASE}/v8/finance/chart/${symbol}`, {
            params: {
                interval,
                range: period,
            },
        })

        const result = response.data?.chart?.result?.[0]
        if (!result) throw new Error('No data found')

        const timestamps = result.timestamp || []
        const quote = result.indicators?.quote?.[0] || {}

        // Format data for charts
        const data = timestamps.map((timestamp, i) => ({
            time: timestamp,
            open: quote.open?.[i],
            high: quote.high?.[i],
            low: quote.low?.[i],
            close: quote.close?.[i],
            volume: quote.volume?.[i],
        })).filter(d => d.close !== null && d.close !== undefined)

        return {
            symbol: result.meta.symbol,
            currency: result.meta.currency,
            data,
        }
    } catch (error) {
        console.error(`Error fetching history for ${symbol}:`, error)
        throw error
    }
}

/**
 * Search for symbols
 */
export async function searchSymbols(query) {
    if (!query || query.length < 1) return []

    try {
        const response = await axios.get(`${YAHOO_BASE}/v1/finance/search`, {
            params: {
                q: query,
                quotesCount: 10,
                newsCount: 0,
                enableFuzzyQuery: true,
                quotesQueryId: 'tss_match_phrase_query',
            },
        })

        const quotes = response.data?.quotes || []

        return quotes.map(q => ({
            symbol: q.symbol,
            name: q.shortname || q.longname || q.symbol,
            exchange: q.exchange,
            type: q.quoteType,
            score: q.score,
        }))
    } catch (error) {
        console.error('Error searching symbols:', error)
        return []
    }
}

/**
 * Get multiple quotes at once
 */
export async function getMultipleQuotes(symbols) {
    try {
        const promises = symbols.map(symbol => getQuote(symbol).catch(() => null))
        const results = await Promise.all(promises)
        return results.filter(Boolean)
    } catch (error) {
        console.error('Error fetching multiple quotes:', error)
        return []
    }
}

/**
 * Get quote with simple retry logic
 */
export async function getQuoteWithRetry(symbol, retries = 2) {
    for (let i = 0; i < retries; i++) {
        try {
            return await getQuote(symbol)
        } catch (error) {
            if (i === retries - 1) throw error
            await new Promise(resolve => setTimeout(resolve, 1000))
        }
    }
}

/**
 * Stock screener presets:
 * - day_gainers: Top gaining stocks
 * - day_losers: Top losing stocks
 * - most_actives: Most actively traded stocks
 */
export async function getScreener(screenerId = 'day_gainers', count = 25) {
    try {
        const response = await axios.get(`${YAHOO_BASE}/v1/finance/screener/predefined/saved`, {
            params: {
                formatted: true,
                lang: 'en-US',
                region: 'US',
                scrIds: screenerId,
                count,
            },
        })

        const result = response.data?.finance?.result?.[0]
        if (!result) throw new Error('No screener data found')

        const quotes = result.quotes || []

        return quotes.map(q => ({
            symbol: q.symbol,
            name: q.shortName || q.longName || q.symbol,
            displayName: q.displayName || q.shortName,
            price: q.regularMarketPrice?.raw || q.regularMarketPrice,
            previousClose: q.regularMarketPreviousClose?.raw || q.regularMarketPreviousClose,
            change: q.regularMarketChange?.raw || q.regularMarketChange,
            changePercent: q.regularMarketChangePercent?.raw || q.regularMarketChangePercent,
            volume: q.regularMarketVolume?.raw || q.regularMarketVolume,
            marketCap: q.marketCap?.raw || q.marketCap,
            dayHigh: q.regularMarketDayHigh?.raw || q.regularMarketDayHigh,
            dayLow: q.regularMarketDayLow?.raw || q.regularMarketDayLow,
            fiftyTwoWeekHigh: q.fiftyTwoWeekHigh?.raw || q.fiftyTwoWeekHigh,
            fiftyTwoWeekLow: q.fiftyTwoWeekLow?.raw || q.fiftyTwoWeekLow,
            currency: q.currency || 'USD',
            exchange: q.fullExchangeName || q.exchange,
            quoteType: q.quoteType,
        }))
    } catch (error) {
        console.error(`Error fetching screener ${screenerId}:`, error)
        throw error
    }
}

export default {
    getQuote,
    getHistory,
    searchSymbols,
    getMultipleQuotes,
    getQuoteWithRetry,
    getScreener,
}
