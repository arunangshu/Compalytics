import axios from 'axios'

const MFAPI_BASE = '/api/mfapi'

/**
 * MFapi.in API Service
 * Used for: Indian Mutual Funds data
 * Free, no API key required
 */

/**
 * Get all mutual fund schemes
 */
export async function getAllSchemes() {
    try {
        const response = await axios.get(`${MFAPI_BASE}/mf`)
        return response.data || []
    } catch (error) {
        console.error('MFapi: Error fetching all schemes:', error)
        return []
    }
}

/**
 * Get scheme details with NAV history
 */
export async function getSchemeDetails(schemeCode) {
    try {
        const response = await axios.get(`${MFAPI_BASE}/mf/${schemeCode}`)
        const data = response.data

        if (!data || !data.meta) throw new Error('Invalid scheme data')

        // Parse NAV history
        const navHistory = (data.data || []).map(item => ({
            date: item.date,
            nav: parseFloat(item.nav),
        }))

        // Calculate changes
        const currentNav = navHistory[0]?.nav || 0
        const prevNav = navHistory[1]?.nav || currentNav
        const change = currentNav - prevNav
        const changePercent = prevNav ? (change / prevNav) * 100 : 0

        return {
            schemeCode: data.meta.scheme_code,
            schemeName: data.meta.scheme_name,
            fundHouse: data.meta.fund_house,
            schemeType: data.meta.scheme_type,
            schemeCategory: data.meta.scheme_category,
            currentNav,
            previousNav: prevNav,
            change,
            changePercent,
            navHistory,
            lastUpdated: navHistory[0]?.date,
        }
    } catch (error) {
        console.error(`MFapi: Error fetching scheme ${schemeCode}:`, error)
        throw error
    }
}

/**
 * Get NAV history with date range
 */
export async function getNAVHistory(schemeCode, startDate, endDate) {
    try {
        let url = `${MFAPI_BASE}/mf/${schemeCode}`
        const params = new URLSearchParams()

        if (startDate) params.append('startDate', startDate)
        if (endDate) params.append('endDate', endDate)

        if (params.toString()) {
            url += `?${params.toString()}`
        }

        const response = await axios.get(url)
        const data = response.data

        return (data.data || []).map(item => ({
            time: new Date(item.date.split('-').reverse().join('-')).getTime() / 1000,
            value: parseFloat(item.nav),
        }))
    } catch (error) {
        console.error(`MFapi: Error fetching NAV history for ${schemeCode}:`, error)
        return []
    }
}

/**
 * Search mutual funds by name
 */
export async function searchSchemes(query) {
    try {
        // MFapi doesn't have a search endpoint, so we fetch all and filter
        const allSchemes = await getAllSchemes()
        const queryLower = query.toLowerCase()

        return allSchemes
            .filter(scheme =>
                scheme.schemeName?.toLowerCase().includes(queryLower) ||
                scheme.schemeCode?.toString().includes(query)
            )
            .slice(0, 20)
            .map(scheme => ({
                schemeCode: scheme.schemeCode,
                name: scheme.schemeName,
            }))
    } catch (error) {
        console.error('MFapi: Error searching schemes:', error)
        return []
    }
}

/**
 * Get historical NAV formatted for charts
 */
export async function getChartData(schemeCode, days = 365) {
    try {
        const response = await axios.get(`${MFAPI_BASE}/mf/${schemeCode}`)
        const data = response.data?.data || []

        // Take only requested number of days
        const limitedData = data.slice(0, days)

        // Convert to chart format (reverse to get chronological order)
        return limitedData.reverse().map(item => {
            const [day, month, year] = item.date.split('-')
            const timestamp = new Date(`${year}-${month}-${day}`).getTime() / 1000

            return {
                time: timestamp,
                value: parseFloat(item.nav),
            }
        })
    } catch (error) {
        console.error(`MFapi: Error fetching chart data for ${schemeCode}:`, error)
        return []
    }
}

/**
 * Get multiple schemes data
 */
export async function getMultipleSchemes(schemeCodes) {
    try {
        const promises = schemeCodes.map(code =>
            getSchemeDetails(code).catch(() => null)
        )
        const results = await Promise.all(promises)
        return results.filter(Boolean)
    } catch (error) {
        console.error('MFapi: Error fetching multiple schemes:', error)
        return []
    }
}

export default {
    getAllSchemes,
    getSchemeDetails,
    getNAVHistory,
    searchSchemes,
    getChartData,
    getMultipleSchemes,
}
