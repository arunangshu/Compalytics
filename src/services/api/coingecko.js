import axios from 'axios'
import { API_CONFIG } from '../../utils/constants'

const COINGECKO_BASE = '/api/coingecko'

// Create axios instance with API key header
const coinGeckoApi = axios.create({
    baseURL: COINGECKO_BASE,
    headers: {
        'x-cg-demo-api-key': API_CONFIG.COINGECKO_KEY,
    },
})

/**
 * CoinGecko API Service
 * Used for: Cryptocurrency data
 */

/**
 * Get list of top coins by market cap
 */
export async function getTopCoins(limit = 50, currency = 'usd') {
    try {
        const response = await coinGeckoApi.get('/api/v3/coins/markets', {
            params: {
                vs_currency: currency,
                order: 'market_cap_desc',
                per_page: limit,
                page: 1,
                sparkline: true,
                price_change_percentage: '24h,7d',
            },
        })

        return response.data.map(coin => ({
            id: coin.id,
            symbol: coin.symbol.toUpperCase(),
            name: coin.name,
            image: coin.image,
            price: coin.current_price,
            marketCap: coin.market_cap,
            volume: coin.total_volume,
            change24h: coin.price_change_percentage_24h,
            change7d: coin.price_change_percentage_7d_in_currency,
            high24h: coin.high_24h,
            low24h: coin.low_24h,
            rank: coin.market_cap_rank,
            sparkline: coin.sparkline_in_7d?.price || [],
            lastUpdated: coin.last_updated,
        }))
    } catch (error) {
        console.error('CoinGecko: Error fetching top coins:', error)
        throw error
    }
}

/**
 * Get detailed coin data
 */
export async function getCoinDetails(coinId) {
    try {
        const response = await coinGeckoApi.get(`/api/v3/coins/${coinId}`, {
            params: {
                localization: false,
                tickers: false,
                market_data: true,
                community_data: false,
                developer_data: false,
                sparkline: true,
            },
        })

        const coin = response.data
        const market = coin.market_data

        return {
            id: coin.id,
            symbol: coin.symbol.toUpperCase(),
            name: coin.name,
            image: coin.image?.large,
            description: coin.description?.en,
            price: market.current_price,
            marketCap: market.market_cap,
            volume: market.total_volume,
            change24h: market.price_change_percentage_24h,
            change7d: market.price_change_percentage_7d,
            change30d: market.price_change_percentage_30d,
            high24h: market.high_24h,
            low24h: market.low_24h,
            ath: market.ath,
            athDate: market.ath_date,
            atl: market.atl,
            atlDate: market.atl_date,
            circulatingSupply: market.circulating_supply,
            totalSupply: market.total_supply,
            rank: coin.market_cap_rank,
            sparkline: market.sparkline_7d?.price || [],
            lastUpdated: market.last_updated,
        }
    } catch (error) {
        console.error(`CoinGecko: Error fetching details for ${coinId}:`, error)
        throw error
    }
}

/**
 * Get historical market data (OHLC)
 * CoinGecko only supports: 1, 7, 14, 30, 90, 180, 365, max
 */
export async function getOHLC(coinId, currency = 'usd', days = 30) {
    try {
        // Map days to valid CoinGecko OHLC values
        const validDays = [1, 7, 14, 30, 90, 180, 365]
        let cgDays = days
        
        if (days === null || days > 365) {
            cgDays = 'max'
        } else {
            // Find nearest valid day count
            cgDays = validDays.reduce((prev, curr) => 
                Math.abs(curr - days) < Math.abs(prev - days) ? curr : prev
            )
        }
        
        const response = await coinGeckoApi.get(`/api/v3/coins/${coinId}/ohlc`, {
            params: {
                vs_currency: currency,
                days: cgDays,
            },
        })

        // CoinGecko OHLC format: [timestamp, open, high, low, close]
        return response.data.map(item => ({
            time: Math.floor(item[0] / 1000), // Convert to seconds for charts
            open: item[1],
            high: item[2],
            low: item[3],
            close: item[4],
        }))
    } catch (error) {
        console.error(`CoinGecko: Error fetching OHLC for ${coinId}:`, error)
        throw error
    }
}

/**
 * Get market chart data (line chart)
 */
export async function getMarketChart(coinId, currency = 'usd', days = 30) {
    try {
        const response = await coinGeckoApi.get(`/api/v3/coins/${coinId}/market_chart`, {
            params: {
                vs_currency: currency,
                days: days,
            },
        })

        const prices = response.data.prices || []

        return prices.map(item => ({
            time: Math.floor(item[0] / 1000), // Convert to seconds
            value: item[1],
        }))
    } catch (error) {
        console.error(`CoinGecko: Error fetching market chart for ${coinId}:`, error)
        throw error
    }
}

/**
 * Search for coins
 */
export async function searchCoins(query) {
    try {
        const response = await coinGeckoApi.get('/api/v3/search', {
            params: { query },
        })

        const coins = response.data?.coins || []

        return coins.slice(0, 15).map(coin => ({
            id: coin.id,
            symbol: coin.symbol.toUpperCase(),
            name: coin.name,
            image: coin.thumb,
            rank: coin.market_cap_rank,
        }))
    } catch (error) {
        console.error('CoinGecko: Error searching coins:', error)
        return []
    }
}

/**
 * Get simple price for multiple coins
 */
export async function getSimplePrices(coinIds, currency = 'usd') {
    try {
        const response = await coinGeckoApi.get('/api/v3/simple/price', {
            params: {
                ids: coinIds.join(','),
                vs_currencies: currency,
                include_24hr_change: true,
                include_24hr_vol: true,
                include_market_cap: true,
            },
        })

        return response.data
    } catch (error) {
        console.error('CoinGecko: Error fetching simple prices:', error)
        return {}
    }
}

/**
 * Get global crypto market data
 */
export async function getGlobalData() {
    try {
        const response = await coinGeckoApi.get('/api/v3/global')
        return response.data?.data
    } catch (error) {
        console.error('CoinGecko: Error fetching global data:', error)
        return null
    }
}

export default {
    getTopCoins,
    getCoinDetails,
    getOHLC,
    getMarketChart,
    searchCoins,
    getSimplePrices,
    getGlobalData,
}
