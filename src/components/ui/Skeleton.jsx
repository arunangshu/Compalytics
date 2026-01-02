/**
 * Skeleton loader components for loading states
 */

export default function Skeleton({ className = '', ...props }) {
    return (
        <div
            className={`skeleton rounded-lg bg-white/5 ${className}`}
            {...props}
        />
    )
}

export function SkeletonText({ lines = 1, className = '' }) {
    return (
        <div className={`space-y-2 ${className}`}>
            {Array.from({ length: lines }).map((_, i) => (
                <Skeleton
                    key={i}
                    className="h-4"
                    style={{ width: i === lines - 1 && lines > 1 ? '70%' : '100%' }}
                />
            ))}
        </div>
    )
}

export function SkeletonCard({ className = '' }) {
    return (
        <div className={`glass-card animate-pulse ${className}`}>
            <div className="flex items-start justify-between mb-4">
                <div>
                    <Skeleton className="h-5 w-24 mb-2" />
                    <Skeleton className="h-4 w-32" />
                </div>
                <Skeleton className="h-8 w-8 rounded-lg" />
            </div>
            <Skeleton className="h-8 w-28 mb-2" />
            <Skeleton className="h-4 w-20" />
        </div>
    )
}

export function SkeletonAssetCard({ className = '' }) {
    return (
        <div className={`glass-card p-4 animate-pulse ${className}`}>
            <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1">
                    <Skeleton className="h-4 w-20 mb-1" />
                    <Skeleton className="h-3 w-32" />
                </div>
                <div className="text-right">
                    <Skeleton className="h-5 w-24 mb-1" />
                    <Skeleton className="h-4 w-16 ml-auto" />
                </div>
            </div>
        </div>
    )
}

export function SkeletonChart({ className = '' }) {
    return (
        <div className={`glass-card animate-pulse ${className}`}>
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div>
                        <Skeleton className="h-6 w-32 mb-1" />
                        <Skeleton className="h-4 w-48" />
                    </div>
                </div>
                <div className="text-right">
                    <Skeleton className="h-8 w-28 mb-1" />
                    <Skeleton className="h-5 w-20 ml-auto" />
                </div>
            </div>
            <Skeleton className="h-64 w-full rounded-xl" />
            <div className="flex justify-center gap-2 mt-4">
                {Array.from({ length: 7 }).map((_, i) => (
                    <Skeleton key={i} className="h-8 w-12 rounded-lg" />
                ))}
            </div>
        </div>
    )
}

export function SkeletonNewsFeed({ items = 3, className = '' }) {
    return (
        <div className={`space-y-4 ${className}`}>
            {Array.from({ length: items }).map((_, i) => (
                <div key={i} className="glass-card p-4 animate-pulse">
                    <div className="flex gap-4">
                        <Skeleton className="h-20 w-28 rounded-lg flex-shrink-0" />
                        <div className="flex-1">
                            <Skeleton className="h-4 w-full mb-2" />
                            <Skeleton className="h-4 w-3/4 mb-3" />
                            <div className="flex items-center gap-2">
                                <Skeleton className="h-3 w-16" />
                                <Skeleton className="h-3 w-20" />
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}
