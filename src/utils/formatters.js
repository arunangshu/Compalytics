/**
 * Valid ISO 4217 currency codes that we support
 */
const VALID_CURRENCIES = new Set(['USD', 'INR', 'EUR', 'GBP', 'JPY', 'CNY', 'AUD', 'CAD', 'CHF', 'HKD', 'SGD', 'AED', 'BTC', 'ETH'])

/**
 * Format currency value with proper symbol and separators
 * If currency is not a valid ISO code, formats as a plain number with the unit as suffix
 */
export function formatCurrency(value, currency = 'INR', options = {}) {
    if (value === null || value === undefined || isNaN(value)) return '—'

    const { compact = false, decimals: customDecimals } = options
    
    // Auto-determine decimals based on value magnitude for small values
    const absValue = Math.abs(value)
    let decimals = customDecimals ?? 2
    if (customDecimals === undefined) {
        if (absValue > 0 && absValue < 0.0001) decimals = 8
        else if (absValue < 0.001) decimals = 6
        else if (absValue < 0.01) decimals = 5
        else if (absValue < 0.1) decimals = 4
        else if (absValue < 1) decimals = 3
        else decimals = 2
    }

    // Check if it's a valid currency code
    if (!VALID_CURRENCIES.has(currency)) {
        // Format as plain number with unit suffix
        const formatter = new Intl.NumberFormat('en-US', {
            minimumFractionDigits: compact ? 0 : Math.min(decimals, 2),
            maximumFractionDigits: compact ? 2 : decimals,
            notation: compact ? 'compact' : 'standard',
        })
        return `${formatter.format(value)} ${currency}`
    }

    const formatter = new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: compact ? 0 : Math.min(decimals, 2),
        maximumFractionDigits: compact ? 2 : decimals,
        notation: compact ? 'compact' : 'standard',
    })

    return formatter.format(value)
}

/**
 * Format percentage change with color indicator
 */
export function formatPercent(value, options = {}) {
    if (value === null || value === undefined || isNaN(value)) return '—'

    const { showSign = true, decimals = 2 } = options
    const sign = value >= 0 ? '+' : ''
    const formatted = value.toFixed(decimals)

    return showSign ? `${sign}${formatted}%` : `${formatted}%`
}

/**
 * Format large numbers with abbreviations (K, M, B, T)
 */
export function formatLargeNumber(value, decimals = 2) {
    if (value === null || value === undefined || isNaN(value)) return '—'

    const absValue = Math.abs(value)
    const sign = value < 0 ? '-' : ''

    if (absValue >= 1e12) {
        return `${sign}${(absValue / 1e12).toFixed(decimals)}T`
    }
    if (absValue >= 1e9) {
        return `${sign}${(absValue / 1e9).toFixed(decimals)}B`
    }
    if (absValue >= 1e6) {
        return `${sign}${(absValue / 1e6).toFixed(decimals)}M`
    }
    if (absValue >= 1e3) {
        return `${sign}${(absValue / 1e3).toFixed(decimals)}K`
    }

    return `${sign}${absValue.toFixed(decimals)}`
}

/**
 * Format number with Indian numbering system (lakhs, crores)
 */
export function formatIndianNumber(value, decimals = 2) {
    if (value === null || value === undefined || isNaN(value)) return '—'

    const absValue = Math.abs(value)
    const sign = value < 0 ? '-' : ''

    if (absValue >= 1e7) {
        return `${sign}${(absValue / 1e7).toFixed(decimals)} Cr`
    }
    if (absValue >= 1e5) {
        return `${sign}${(absValue / 1e5).toFixed(decimals)} L`
    }
    if (absValue >= 1e3) {
        return `${sign}${(absValue / 1e3).toFixed(decimals)}K`
    }

    return `${sign}${absValue.toFixed(decimals)}`
}

/**
 * Format date based on timeframe
 */
export function formatDate(timestamp, format = 'short') {
    if (!timestamp) return '—'

    const date = new Date(timestamp)

    const formats = {
        time: {
            hour: '2-digit',
            minute: '2-digit',
        },
        short: {
            month: 'short',
            day: 'numeric',
        },
        medium: {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        },
        long: {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        },
        full: {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        },
    }

    return new Intl.DateTimeFormat('en-IN', formats[format]).format(date)
}

/**
 * Format relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(timestamp) {
    if (!timestamp) return '—'

    const now = new Date()
    const date = new Date(timestamp)
    const diffMs = now - date
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`

    return formatDate(timestamp, 'short')
}

/**
 * Get color class based on value (gain/loss)
 */
export function getChangeColor(value) {
    if (value === null || value === undefined || isNaN(value)) return ''
    return value >= 0 ? 'text-gain' : 'text-loss'
}

/**
 * Get background color class based on value
 */
export function getChangeBgColor(value) {
    if (value === null || value === undefined || isNaN(value)) return ''
    return value >= 0 ? 'bg-gain/10' : 'bg-loss/10'
}

/**
 * Format price smartly based on magnitude
 */
export function formatPrice(value, currency = 'USD') {
    if (value === null || value === undefined || isNaN(value)) return '—'

    const absValue = Math.abs(value)
    let decimals = 2

    // More decimals for small prices (crypto like DOGE, SHIB)
    if (absValue > 0 && absValue < 0.0001) decimals = 8
    else if (absValue < 0.001) decimals = 6
    else if (absValue < 0.01) decimals = 5
    else if (absValue < 0.1) decimals = 4
    else if (absValue < 1) decimals = 3
    else if (absValue < 100) decimals = 2
    else decimals = 2

    return formatCurrency(value, currency, { decimals })
}

/**
 * Get smart precision for a value (useful for charts and analytics)
 */
export function getSmartPrecision(value) {
    if (value === null || value === undefined || isNaN(value)) return 2
    
    const absValue = Math.abs(value)
    if (absValue === 0) return 2
    if (absValue < 0.0001) return 8
    if (absValue < 0.001) return 6
    if (absValue < 0.01) return 5
    if (absValue < 0.1) return 4
    if (absValue < 1) return 3
    return 2
}

/**
 * Format a number with smart precision (no currency symbol)
 */
export function formatSmartNumber(value) {
    if (value === null || value === undefined || isNaN(value)) return '—'
    
    const precision = getSmartPrecision(value)
    return value.toFixed(precision)
}

/**
 * Parse symbol to extract info
 */
export function parseSymbol(symbol) {
    if (!symbol) return { base: symbol, suffix: '', exchange: '' }

    if (symbol.endsWith('.NS')) {
        return { base: symbol.replace('.NS', ''), suffix: '.NS', exchange: 'NSE' }
    }
    if (symbol.endsWith('.BO')) {
        return { base: symbol.replace('.BO', ''), suffix: '.BO', exchange: 'BSE' }
    }
    if (symbol.includes('=F')) {
        return { base: symbol.replace('=F', ''), suffix: '=F', exchange: 'Futures' }
    }

    return { base: symbol, suffix: '', exchange: '' }
}
