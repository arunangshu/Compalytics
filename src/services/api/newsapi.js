import axios from 'axios'
import { API_CONFIG } from '../../utils/constants'

const NEWSAPI_BASE = '/api/newsapi'
const API_KEY = API_CONFIG.NEWSAPI_KEY

/**
 * NewsAPI Service
 * Used for: General news search by keyword/asset name
 */

/**
 * Search news by query/asset name
 */
export async function searchNews(query, options = {}) {
    try {
        const {
            pageSize = 20,
            sortBy = 'publishedAt',
            language = 'en',
        } = options

        const response = await axios.get(`${NEWSAPI_BASE}/v2/everything`, {
            params: {
                q: query,
                pageSize,
                sortBy,
                language,
                apiKey: API_KEY,
            },
        })

        const articles = response.data?.articles || []

        return articles.map((article, index) => ({
            id: `newsapi-${index}-${Date.now()}`,
            headline: article.title,
            summary: article.description,
            source: article.source?.name || 'Unknown',
            url: article.url,
            image: article.urlToImage,
            datetime: new Date(article.publishedAt).getTime(),
            category: 'general',
            provider: 'newsapi',
        }))
    } catch (error) {
        console.error(`NewsAPI: Error searching news for "${query}":`, error)
        return []
    }
}

/**
 * Get top headlines by category
 */
export async function getTopHeadlines(category = 'business', country = 'us') {
    try {
        const response = await axios.get(`${NEWSAPI_BASE}/v2/top-headlines`, {
            params: {
                category,
                country,
                pageSize: 20,
                apiKey: API_KEY,
            },
        })

        const articles = response.data?.articles || []

        return articles.map((article, index) => ({
            id: `newsapi-headlines-${index}-${Date.now()}`,
            headline: article.title,
            summary: article.description,
            source: article.source?.name || 'Unknown',
            url: article.url,
            image: article.urlToImage,
            datetime: new Date(article.publishedAt).getTime(),
            category,
            provider: 'newsapi',
        }))
    } catch (error) {
        console.error('NewsAPI: Error fetching top headlines:', error)
        return []
    }
}

export default {
    searchNews,
    getTopHeadlines,
}
