import axios from 'axios'
import { API_CONFIG } from '../../utils/constants'

const FINNHUB_BASE = '/api/finnhub'
const API_KEY = API_CONFIG.FINNHUB_KEY

/**
 * Finnhub API Service
 * Used for: US Stocks (real-time), Company News
 */

/**
 * Get real-time quote for a US stock
 */
export async function getQuote(symbol) {
    try {
        const response = await axios.get(`${FINNHUB_BASE}/api/v1/quote`, {
            params: {
                symbol,
                token: API_KEY,
            },
        })

        const data = response.data
        if (!data || data.c === 0) throw new Error('No data found')

        return {
            symbol,
            price: data.c, // Current price
            change: data.d, // Change
            changePercent: data.dp, // Change percent
            dayHigh: data.h,
            dayLow: data.l,
            open: data.o,
            previousClose: data.pc,
            timestamp: data.t * 1000, // Convert to milliseconds
        }
    } catch (error) {
        console.error(`Finnhub: Error fetching quote for ${symbol}:`, error)
        throw error
    }
}

/**
 * Get company profile
 */
export async function getCompanyProfile(symbol) {
    try {
        const response = await axios.get(`${FINNHUB_BASE}/api/v1/stock/profile2`, {
            params: {
                symbol,
                token: API_KEY,
            },
        })

        return response.data
    } catch (error) {
        console.error(`Finnhub: Error fetching profile for ${symbol}:`, error)
        return null
    }
}

/**
 * Get company news
 */
export async function getNews(symbol, fromDate, toDate) {
    try {
        // Default to last 7 days
        const to = toDate || new Date().toISOString().split('T')[0]
        const from = fromDate || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

        const response = await axios.get(`${FINNHUB_BASE}/api/v1/company-news`, {
            params: {
                symbol,
                from,
                to,
                token: API_KEY,
            },
        })

        const articles = response.data || []

        return articles.slice(0, 20).map(article => ({
            id: article.id,
            headline: article.headline,
            summary: article.summary,
            source: article.source,
            url: article.url,
            image: article.image,
            datetime: article.datetime * 1000, // Convert to milliseconds
            category: article.category,
            related: article.related,
        }))
    } catch (error) {
        console.error(`Finnhub: Error fetching news for ${symbol}:`, error)
        return []
    }
}

/**
 * Get market news (general)
 */
export async function getMarketNews(category = 'general') {
    try {
        const response = await axios.get(`${FINNHUB_BASE}/api/v1/news`, {
            params: {
                category,
                token: API_KEY,
            },
        })

        const articles = response.data || []

        return articles.slice(0, 20).map(article => ({
            id: article.id,
            headline: article.headline,
            summary: article.summary,
            source: article.source,
            url: article.url,
            image: article.image,
            datetime: article.datetime * 1000,
            category: article.category,
        }))
    } catch (error) {
        console.error('Finnhub: Error fetching market news:', error)
        return []
    }
}

/**
 * Symbol lookup/search
 */
export async function searchSymbols(query) {
    try {
        const response = await axios.get(`${FINNHUB_BASE}/api/v1/search`, {
            params: {
                q: query,
                token: API_KEY,
            },
        })

        const results = response.data?.result || []

        return results.slice(0, 10).map(item => ({
            symbol: item.symbol,
            name: item.description,
            type: item.type,
        }))
    } catch (error) {
        console.error('Finnhub: Error searching symbols:', error)
        return []
    }
}

/**
 * Get candlestick data (historical OHLCV)
 */
export async function getCandles(symbol, resolution, from, to) {
    try {
        const response = await axios.get(`${FINNHUB_BASE}/api/v1/stock/candle`, {
            params: {
                symbol,
                resolution, // 1, 5, 15, 30, 60, D, W, M
                from: Math.floor(from / 1000),
                to: Math.floor(to / 1000),
                token: API_KEY,
            },
        })

        const data = response.data
        if (data.s !== 'ok') throw new Error('No data available')

        return data.t.map((timestamp, i) => ({
            time: timestamp,
            open: data.o[i],
            high: data.h[i],
            low: data.l[i],
            close: data.c[i],
            volume: data.v[i],
        }))
    } catch (error) {
        console.error(`Finnhub: Error fetching candles for ${symbol}:`, error)
        throw error
    }
}

export default {
    getQuote,
    getCompanyProfile,
    getNews,
    getMarketNews,
    searchSymbols,
    getCandles,
}
