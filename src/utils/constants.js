// API Configuration - loaded from environment variables
export const API_CONFIG = {
    FINNHUB_KEY: import.meta.env.VITE_FINNHUB_KEY || '',
    COINGECKO_KEY: import.meta.env.VITE_COINGECKO_KEY || '',
    NEWSAPI_KEY: import.meta.env.VITE_NEWSAPI_KEY || '',
}

// Asset categories
export const ASSET_CATEGORIES = {
    INDIAN_STOCKS: 'indian-stocks',
    US_STOCKS: 'us-stocks',
    CRYPTO: 'crypto',
    COMMODITIES: 'commodities',
    ETFS: 'etfs',
    MUTUAL_FUNDS: 'mutual-funds',
    CURRENCIES: 'currencies',
}

// Category display info
export const CATEGORY_INFO = {
    [ASSET_CATEGORIES.INDIAN_STOCKS]: {
        name: 'Indian Stocks',
        icon: 'TrendingUp',
        description: 'NSE & BSE listed companies',
        color: '#f97316',
    },
    [ASSET_CATEGORIES.US_STOCKS]: {
        name: 'US Stocks',
        icon: 'Building2',
        description: 'NYSE & NASDAQ listed companies',
        color: '#3b82f6',
    },
    [ASSET_CATEGORIES.CRYPTO]: {
        name: 'Cryptocurrencies',
        icon: 'Bitcoin',
        description: 'Digital currencies & tokens',
        color: '#f59e0b',
    },
    [ASSET_CATEGORIES.COMMODITIES]: {
        name: 'Commodities',
        icon: 'Gem',
        description: 'Gold, Silver, Oil & more',
        color: '#eab308',
    },
    [ASSET_CATEGORIES.ETFS]: {
        name: 'ETFs',
        icon: 'PieChart',
        description: 'Exchange traded funds',
        color: '#8b5cf6',
    },
    [ASSET_CATEGORIES.MUTUAL_FUNDS]: {
        name: 'Mutual Funds',
        icon: 'Wallet',
        description: 'Indian mutual fund schemes',
        color: '#10b981',
    },
    [ASSET_CATEGORIES.CURRENCIES]: {
        name: 'Currencies',
        icon: 'Banknote',
        description: 'Foreign exchange rates in INR',
        color: '#06b6d4',
    },
}

// Timeframe configurations
export const TIMEFRAMES = {
    '1D': { label: '1D', interval: '1m', period: '1d', days: 1 },
    '7D': { label: '7D', interval: '15m', period: '7d', days: 7 },
    '1M': { label: '1M', interval: '1h', period: '1mo', days: 30 },
    '6M': { label: '6M', interval: '1d', period: '6mo', days: 180 },
    '1Y': { label: '1Y', interval: '1d', period: '1y', days: 365 },
    '5Y': { label: '5Y', interval: '1wk', period: '5y', days: 1825 },
    'MAX': { label: 'Max', interval: '1mo', period: 'max', days: null },
}

// Popular assets for each category
export const POPULAR_ASSETS = {
    [ASSET_CATEGORIES.INDIAN_STOCKS]: [
        { symbol: 'RELIANCE.NS', name: 'Reliance Industries', exchange: 'NSE' },
        { symbol: 'TCS.NS', name: 'Tata Consultancy Services', exchange: 'NSE' },
        { symbol: 'HDFCBANK.NS', name: 'HDFC Bank', exchange: 'NSE' },
        { symbol: 'INFY.NS', name: 'Infosys', exchange: 'NSE' },
        { symbol: 'ICICIBANK.NS', name: 'ICICI Bank', exchange: 'NSE' },
        { symbol: 'HINDUNILVR.NS', name: 'Hindustan Unilever', exchange: 'NSE' },
        { symbol: 'SBIN.NS', name: 'State Bank of India', exchange: 'NSE' },
        { symbol: 'BHARTIARTL.NS', name: 'Bharti Airtel', exchange: 'NSE' },
        { symbol: 'ITC.NS', name: 'ITC Limited', exchange: 'NSE' },
        { symbol: 'KOTAKBANK.NS', name: 'Kotak Mahindra Bank', exchange: 'NSE' },
        { symbol: 'LT.NS', name: 'Larsen & Toubro', exchange: 'NSE' },
        { symbol: 'AXISBANK.NS', name: 'Axis Bank', exchange: 'NSE' },
    ],
    [ASSET_CATEGORIES.US_STOCKS]: [
        { symbol: 'AAPL', name: 'Apple Inc.', exchange: 'NASDAQ' },
        { symbol: 'MSFT', name: 'Microsoft Corporation', exchange: 'NASDAQ' },
        { symbol: 'GOOGL', name: 'Alphabet Inc.', exchange: 'NASDAQ' },
        { symbol: 'AMZN', name: 'Amazon.com Inc.', exchange: 'NASDAQ' },
        { symbol: 'NVDA', name: 'NVIDIA Corporation', exchange: 'NASDAQ' },
        { symbol: 'META', name: 'Meta Platforms Inc.', exchange: 'NASDAQ' },
        { symbol: 'TSLA', name: 'Tesla Inc.', exchange: 'NASDAQ' },
        { symbol: 'BRK-B', name: 'Berkshire Hathaway', exchange: 'NYSE' },
        { symbol: 'JPM', name: 'JPMorgan Chase', exchange: 'NYSE' },
        { symbol: 'V', name: 'Visa Inc.', exchange: 'NYSE' },
        { symbol: 'JNJ', name: 'Johnson & Johnson', exchange: 'NYSE' },
        { symbol: 'WMT', name: 'Walmart Inc.', exchange: 'NYSE' },
    ],
    [ASSET_CATEGORIES.CRYPTO]: [
        { symbol: 'bitcoin', name: 'Bitcoin', id: 'bitcoin' },
        { symbol: 'ethereum', name: 'Ethereum', id: 'ethereum' },
        { symbol: 'tether', name: 'Tether', id: 'tether' },
        { symbol: 'binancecoin', name: 'BNB', id: 'binancecoin' },
        { symbol: 'solana', name: 'Solana', id: 'solana' },
        { symbol: 'ripple', name: 'XRP', id: 'ripple' },
        { symbol: 'cardano', name: 'Cardano', id: 'cardano' },
        { symbol: 'dogecoin', name: 'Dogecoin', id: 'dogecoin' },
        { symbol: 'polkadot', name: 'Polkadot', id: 'polkadot' },
        { symbol: 'avalanche-2', name: 'Avalanche', id: 'avalanche-2' },
    ],
    [ASSET_CATEGORIES.COMMODITIES]: [
        // Precious Metals
        { symbol: 'GC=F', name: 'Gold', type: 'precious-metal', icon: '🥇' },
        { symbol: 'SI=F', name: 'Silver', type: 'precious-metal', icon: '🥈' },
        { symbol: 'PL=F', name: 'Platinum', type: 'precious-metal', icon: '💎' },
        { symbol: 'PA=F', name: 'Palladium', type: 'precious-metal', icon: '⚪' },
        // Energy
        { symbol: 'CL=F', name: 'Crude Oil WTI', type: 'energy', icon: '🛢️' },
        { symbol: 'BZ=F', name: 'Brent Crude Oil', type: 'energy', icon: '🛢️' },
        { symbol: 'NG=F', name: 'Natural Gas', type: 'energy', icon: '🔥' },
        { symbol: 'RB=F', name: 'Gasoline RBOB', type: 'energy', icon: '⛽' },
        { symbol: 'HO=F', name: 'Heating Oil', type: 'energy', icon: '🏠' },
        // Industrial Metals
        { symbol: 'HG=F', name: 'Copper', type: 'industrial-metal', icon: '🔶' },
        { symbol: 'ALI=F', name: 'Aluminum', type: 'industrial-metal', icon: '🔩' },
        // Agriculture - Grains
        { symbol: 'ZC=F', name: 'Corn', type: 'agriculture', icon: '🌽' },
        { symbol: 'ZW=F', name: 'Wheat', type: 'agriculture', icon: '🌾' },
        { symbol: 'ZS=F', name: 'Soybeans', type: 'agriculture', icon: '🫘' },
        { symbol: 'ZO=F', name: 'Oats', type: 'agriculture', icon: '🥣' },
        { symbol: 'ZR=F', name: 'Rice', type: 'agriculture', icon: '🍚' },
        // Agriculture - Softs
        { symbol: 'KC=F', name: 'Coffee', type: 'agriculture', icon: '☕' },
        { symbol: 'SB=F', name: 'Sugar', type: 'agriculture', icon: '🍬' },
        { symbol: 'CC=F', name: 'Cocoa', type: 'agriculture', icon: '🍫' },
        { symbol: 'CT=F', name: 'Cotton', type: 'agriculture', icon: '🧶' },
        { symbol: 'OJ=F', name: 'Orange Juice', type: 'agriculture', icon: '🍊' },
        // Livestock
        { symbol: 'LE=F', name: 'Live Cattle', type: 'livestock', icon: '🐄' },
        { symbol: 'HE=F', name: 'Lean Hogs', type: 'livestock', icon: '🐷' },
        { symbol: 'GF=F', name: 'Feeder Cattle', type: 'livestock', icon: '🐂' },
    ],
    [ASSET_CATEGORIES.ETFS]: [
        // US ETFs
        { symbol: 'SPY', name: 'SPDR S&P 500 ETF', market: 'US' },
        { symbol: 'QQQ', name: 'Invesco QQQ Trust (Nasdaq-100)', market: 'US' },
        { symbol: 'VTI', name: 'Vanguard Total Stock Market', market: 'US' },
        { symbol: 'VOO', name: 'Vanguard S&P 500 ETF', market: 'US' },
        { symbol: 'IVV', name: 'iShares Core S&P 500 ETF', market: 'US' },
        { symbol: 'IWM', name: 'iShares Russell 2000', market: 'US' },
        { symbol: 'EEM', name: 'iShares MSCI Emerging Markets', market: 'US' },
        { symbol: 'VWO', name: 'Vanguard FTSE Emerging Markets', market: 'US' },
        { symbol: 'GLD', name: 'SPDR Gold Shares', market: 'US' },
        { symbol: 'SLV', name: 'iShares Silver Trust', market: 'US' },
        { symbol: 'USO', name: 'United States Oil Fund', market: 'US' },
        { symbol: 'XLF', name: 'Financial Select Sector SPDR', market: 'US' },
        { symbol: 'XLK', name: 'Technology Select Sector SPDR', market: 'US' },
        { symbol: 'XLE', name: 'Energy Select Sector SPDR', market: 'US' },
        { symbol: 'XLV', name: 'Health Care Select Sector SPDR', market: 'US' },
        { symbol: 'ARKK', name: 'ARK Innovation ETF', market: 'US' },
        { symbol: 'VNQ', name: 'Vanguard Real Estate ETF', market: 'US' },
        { symbol: 'BND', name: 'Vanguard Total Bond Market', market: 'US' },
        { symbol: 'TLT', name: 'iShares 20+ Year Treasury Bond', market: 'US' },
        { symbol: 'DIA', name: 'SPDR Dow Jones Industrial', market: 'US' },
        // Indian ETFs
        { symbol: 'NIFTYBEES.NS', name: 'Nippon India Nifty BeES', market: 'India' },
        { symbol: 'BANKBEES.NS', name: 'Nippon India Bank BeES', market: 'India' },
        { symbol: 'GOLDBEES.NS', name: 'Nippon India Gold BeES', market: 'India' },
        { symbol: 'JUNIORBEES.NS', name: 'Nippon India Junior BeES', market: 'India' },
        { symbol: 'SETFNIF50.NS', name: 'SBI ETF Nifty 50', market: 'India' },
        { symbol: 'ICICIB22.NS', name: 'ICICI Pru Bharat 22 ETF', market: 'India' },
    ],
    [ASSET_CATEGORIES.MUTUAL_FUNDS]: [
        // Large Cap
        { schemeCode: 119551, name: 'Axis Bluechip Fund', category: 'Large Cap' },
        { schemeCode: 120503, name: 'Mirae Asset Large Cap Fund', category: 'Large Cap' },
        { schemeCode: 100356, name: 'HDFC Top 100 Fund', category: 'Large Cap' },
        { schemeCode: 105758, name: 'SBI Bluechip Fund', category: 'Large Cap' },
        // Mid Cap
        { schemeCode: 119598, name: 'HDFC Mid-Cap Opportunities Fund', category: 'Mid Cap' },
        { schemeCode: 118834, name: 'Axis Midcap Fund', category: 'Mid Cap' },
        { schemeCode: 101757, name: 'Kotak Emerging Equity Fund', category: 'Mid Cap' },
        // Small Cap
        { schemeCode: 118989, name: 'SBI Small Cap Fund', category: 'Small Cap' },
        { schemeCode: 125354, name: 'Axis Small Cap Fund', category: 'Small Cap' },
        { schemeCode: 120823, name: 'Nippon India Small Cap Fund', category: 'Small Cap' },
        // Flexi Cap / Multi Cap
        { schemeCode: 125497, name: 'Parag Parikh Flexi Cap Fund', category: 'Flexi Cap' },
        { schemeCode: 100526, name: 'HDFC Flexi Cap Fund', category: 'Flexi Cap' },
        { schemeCode: 106235, name: 'UTI Flexi Cap Fund', category: 'Flexi Cap' },
        // Sectoral / Thematic
        { schemeCode: 120505, name: 'ICICI Prudential Technology Fund', category: 'Sectoral' },
        { schemeCode: 135781, name: 'Quant Infrastructure Fund', category: 'Sectoral' },
        { schemeCode: 118270, name: 'SBI Healthcare Opportunities Fund', category: 'Sectoral' },
        // Index Funds
        { schemeCode: 120716, name: 'UTI Nifty 50 Index Fund', category: 'Index' },
        { schemeCode: 145552, name: 'HDFC Index Fund Nifty 50', category: 'Index' },
        // ELSS (Tax Saving)
        { schemeCode: 120465, name: 'Axis Long Term Equity Fund', category: 'ELSS' },
        { schemeCode: 119775, name: 'Mirae Asset Tax Saver Fund', category: 'ELSS' },
    ],
    [ASSET_CATEGORIES.CURRENCIES]: [
        { symbol: 'USD', name: 'US Dollar', flag: '🇺🇸' },
        { symbol: 'EUR', name: 'Euro', flag: '🇪🇺' },
        { symbol: 'GBP', name: 'British Pound', flag: '🇬🇧' },
        { symbol: 'JPY', name: 'Japanese Yen', flag: '🇯🇵' },
        { symbol: 'AUD', name: 'Australian Dollar', flag: '🇦🇺' },
        { symbol: 'CAD', name: 'Canadian Dollar', flag: '🇨🇦' },
        { symbol: 'CHF', name: 'Swiss Franc', flag: '🇨🇭' },
        { symbol: 'CNY', name: 'Chinese Yuan', flag: '🇨🇳' },
        { symbol: 'SGD', name: 'Singapore Dollar', flag: '🇸🇬' },
        { symbol: 'HKD', name: 'Hong Kong Dollar', flag: '🇭🇰' },
        { symbol: 'KRW', name: 'South Korean Won', flag: '🇰🇷' },
        { symbol: 'MXN', name: 'Mexican Peso', flag: '🇲🇽' },
        { symbol: 'BRL', name: 'Brazilian Real', flag: '🇧🇷' },
        { symbol: 'ZAR', name: 'South African Rand', flag: '🇿🇦' },
        { symbol: 'THB', name: 'Thai Baht', flag: '🇹🇭' },
        { symbol: 'TRY', name: 'Turkish Lira', flag: '🇹🇷' },
        { symbol: 'SEK', name: 'Swedish Krona', flag: '🇸🇪' },
        { symbol: 'NOK', name: 'Norwegian Krone', flag: '🇳🇴' },
        { symbol: 'DKK', name: 'Danish Krone', flag: '🇩🇰' },
        { symbol: 'PLN', name: 'Polish Złoty', flag: '🇵🇱' },
        { symbol: 'CZK', name: 'Czech Koruna', flag: '🇨🇿' },
        { symbol: 'HUF', name: 'Hungarian Forint', flag: '🇭🇺' },
        { symbol: 'RON', name: 'Romanian Leu', flag: '🇷🇴' },
        { symbol: 'ILS', name: 'Israeli Shekel', flag: '🇮🇱' },
        { symbol: 'MYR', name: 'Malaysian Ringgit', flag: '🇲🇾' },
        { symbol: 'IDR', name: 'Indonesian Rupiah', flag: '🇮🇩' },
        { symbol: 'PHP', name: 'Philippine Peso', flag: '🇵🇭' },
        { symbol: 'NZD', name: 'New Zealand Dollar', flag: '🇳🇿' },
        { symbol: 'ISK', name: 'Icelandic Króna', flag: '🇮🇸' },
    ],
}

// Chart colors for light/dark mode
export const CHART_COLORS = {
    dark: {
        background: 'transparent',
        textColor: '#94a3b8',
        gridColor: 'rgba(255, 255, 255, 0.05)',
        upColor: '#22c55e',
        downColor: '#ef4444',
        lineColor: '#6366f1',
        areaTopColor: 'rgba(99, 102, 241, 0.4)',
        areaBottomColor: 'rgba(99, 102, 241, 0.0)',
    },
    light: {
        background: 'transparent',
        textColor: '#475569',
        gridColor: 'rgba(0, 0, 0, 0.05)',
        upColor: '#16a34a',
        downColor: '#dc2626',
        lineColor: '#4f46e5',
        areaTopColor: 'rgba(79, 70, 229, 0.4)',
        areaBottomColor: 'rgba(79, 70, 229, 0.0)',
    },
}
