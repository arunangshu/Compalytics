import axios from 'axios'

const EXCHANGERATE_BASE = '/api/exchangerate'

/**
 * Currency/Exchange Rate API Service
 * Using Frankfurter API (free, no API key required)
 * Used for: Currency rates, USD to INR conversion
 */

// Cache for exchange rates
let ratesCache = {
    data: null,
    timestamp: 0,
    ttl: 5 * 60 * 1000, // 5 minutes
}

/**
 * Get latest exchange rates
 */
export async function getLatestRates(base = 'USD') {
    try {
        // Check cache
        if (ratesCache.data && Date.now() - ratesCache.timestamp < ratesCache.ttl) {
            return ratesCache.data
        }

        const response = await axios.get(`${EXCHANGERATE_BASE}/latest`, {
            params: { from: base },
        })

        const data = {
            base: response.data.base,
            date: response.data.date,
            rates: response.data.rates,
            timestamp: Date.now(),
        }

        // Update cache
        ratesCache = {
            data,
            timestamp: Date.now(),
            ttl: ratesCache.ttl,
        }

        return data
    } catch (error) {
        console.error('ExchangeRate: Error fetching latest rates:', error)
        // Return cached data if available
        if (ratesCache.data) return ratesCache.data
        throw error
    }
}

/**
 * Get USD to INR rate
 */
export async function getUsdInrRate() {
    try {
        const rates = await getLatestRates('USD')
        return rates.rates?.INR || 90.0 // Fallback rate (updated Jan 2026)
    } catch (error) {
        console.error('ExchangeRate: Error fetching USD/INR rate:', error)
        return 90.0 // Fallback rate (updated Jan 2026)
    }
}

/**
 * Convert amount between currencies
 */
export async function convert(amount, from, to) {
    try {
        const rates = await getLatestRates(from)
        const rate = rates.rates?.[to]

        if (!rate) throw new Error(`Rate not found for ${to}`)

        return {
            from,
            to,
            amount,
            result: amount * rate,
            rate,
            timestamp: rates.timestamp,
        }
    } catch (error) {
        console.error(`ExchangeRate: Error converting ${from} to ${to}:`, error)
        throw error
    }
}

/**
 * Get historical rates for a date range
 * Frankfurter API format: /{start_date}..{end_date}?from=BASE&to=TARGET
 */
export async function getHistoricalRates(base = 'USD', startDate, endDate, target = null) {
    try {
        const params = { from: base }
        if (target) params.to = target
        
        const response = await axios.get(`${EXCHANGERATE_BASE}/${startDate}..${endDate}`, {
            params,
        })

        return response.data
    } catch (error) {
        console.error('ExchangeRate: Error fetching historical rates:', error)
        throw error
    }
}

/**
 * Get historical USD/INR rates for chart
 * Returns a map of date -> rate for easy lookup
 */
export async function getUsdInrHistory(days = 30) {
    try {
        const endDate = new Date().toISOString().split('T')[0]
        const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

        const data = await getHistoricalRates('USD', startDate, endDate, 'INR')
        const rates = data.rates || {}

        return Object.entries(rates)
            .map(([date, currencies]) => ({
                time: new Date(date).getTime() / 1000,
                value: currencies.INR,
            }))
            .sort((a, b) => a.time - b.time)
    } catch (error) {
        console.error('ExchangeRate: Error fetching USD/INR history:', error)
        return []
    }
}

/**
 * Get historical USD/INR rates as a date->rate map for chart conversion
 * @param {string} startDate - Start date in YYYY-MM-DD format
 * @param {string} endDate - End date in YYYY-MM-DD format
 * @returns {Object} Map of date string to INR rate
 */
export async function getUsdInrRatesMap(startDate, endDate) {
    try {
        const data = await getHistoricalRates('USD', startDate, endDate, 'INR')
        const rates = data.rates || {}
        
        // Create a map of date -> rate
        const ratesMap = {}
        for (const [date, currencies] of Object.entries(rates)) {
            ratesMap[date] = currencies.INR
        }
        
        return ratesMap
    } catch (error) {
        console.error('ExchangeRate: Error fetching USD/INR rates map:', error)
        return {}
    }
}

/**
 * Get rate for a specific currency pair
 */
export async function getRate(from, to) {
    try {
        const rates = await getLatestRates(from)
        return {
            from,
            to,
            rate: rates.rates?.[to],
            date: rates.date,
        }
    } catch (error) {
        console.error(`ExchangeRate: Error getting rate for ${from}/${to}:`, error)
        throw error
    }
}

/**
 * Get all available currencies
 */
export async function getAvailableCurrencies() {
    try {
        const response = await axios.get(`${EXCHANGERATE_BASE}/symbols`)
        return response.data?.symbols || {}
    } catch (error) {
        console.error('ExchangeRate: Error fetching currencies:', error)
        return {}
    }
}

/**
 * Format currency rate data for display
 */
export function formatCurrencyData(baseCurrency, targetCurrency, rates) {
    const rate = rates[targetCurrency]
    if (!rate) return null

    return {
        symbol: `${baseCurrency}/${targetCurrency}`,
        name: `${baseCurrency} to ${targetCurrency}`,
        price: rate,
        // We don't have real-time change data from this API
        change: 0,
        changePercent: 0,
        currency: targetCurrency,
    }
}

export default {
    getLatestRates,
    getUsdInrRate,
    convert,
    getHistoricalRates,
    getUsdInrHistory,
    getUsdInrRatesMap,
    getRate,
    getAvailableCurrencies,
    formatCurrencyData,
}
