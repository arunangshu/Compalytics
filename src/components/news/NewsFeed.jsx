import { motion } from 'framer-motion'
import { ExternalLink, Clock, Newspaper } from 'lucide-react'
import { formatRelativeTime } from '../../utils/formatters'
import GlassCard from '../ui/GlassCard'

export default function NewsFeed({
    news = [],
    loading = false,
    error = null,
    className = ''
}) {
    if (loading) {
        return (
            <div className={`space-y-4 ${className}`}>
                {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="glass-card p-4 animate-pulse">
                        <div className="flex gap-4">
                            <div className="h-20 w-28 rounded-lg bg-white/5 flex-shrink-0" />
                            <div className="flex-1">
                                <div className="h-4 w-full bg-white/5 rounded mb-2" />
                                <div className="h-4 w-3/4 bg-white/5 rounded mb-3" />
                                <div className="flex items-center gap-2">
                                    <div className="h-3 w-16 bg-white/5 rounded" />
                                    <div className="h-3 w-20 bg-white/5 rounded" />
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )
    }

    if (error) {
        return (
            <GlassCard className={className}>
                <div className="text-center py-8">
                    <Newspaper className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400">Unable to load news</p>
                    <p className="text-sm text-gray-500">{error}</p>
                </div>
            </GlassCard>
        )
    }

    if (news.length === 0) {
        return (
            <GlassCard className={className}>
                <div className="text-center py-8">
                    <Newspaper className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400">No news available</p>
                </div>
            </GlassCard>
        )
    }

    return (
        <div className={`space-y-4 ${className}`}>
            {news.map((article, index) => (
                <motion.a
                    key={article.id || index}
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="block"
                >
                    <GlassCard
                        className="group transition-all duration-200 hover:border-indigo-500/30"
                        padding="p-4"
                    >
                        <div className="flex gap-4">
                            {/* Image */}
                            {article.image && (
                                <div className="relative h-20 w-28 rounded-lg overflow-hidden flex-shrink-0">
                                    <img
                                        src={article.image}
                                        alt={article.headline}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        onError={(e) => {
                                            e.target.style.display = 'none'
                                        }}
                                    />
                                </div>
                            )}

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <h3 className="font-medium text-white line-clamp-2 group-hover:text-indigo-400 transition-colors">
                                    {article.headline}
                                </h3>

                                {article.summary && (
                                    <p className="text-sm text-gray-400 line-clamp-2 mt-1">
                                        {article.summary}
                                    </p>
                                )}

                                <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                                    <span className="font-medium text-gray-400">
                                        {article.source}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {formatRelativeTime(article.datetime)}
                                    </span>
                                    <ExternalLink className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                            </div>
                        </div>
                    </GlassCard>
                </motion.a>
            ))}
        </div>
    )
}

/**
 * Compact news item for sidebar or smaller spaces
 */
export function NewsItemCompact({ article, className = '' }) {
    return (
        <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`
        block p-3 rounded-xl hover:bg-white/5 transition-colors
        ${className}
      `}
        >
            <h4 className="text-sm text-white line-clamp-2 hover:text-indigo-400 transition-colors">
                {article.headline}
            </h4>
            <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                <span>{article.source}</span>
                <span>•</span>
                <span>{formatRelativeTime(article.datetime)}</span>
            </div>
        </a>
    )
}
