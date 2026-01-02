import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
    TrendingUp, Building2, Bitcoin, Gem, PieChart,
    Wallet, Banknote, Scale, Home, ChevronRight
} from 'lucide-react'
import { useAppStore } from '../../store/appStore'
import { ASSET_CATEGORIES, CATEGORY_INFO } from '../../utils/constants'

const iconMap = {
    TrendingUp,
    Building2,
    Bitcoin,
    Gem,
    PieChart,
    Wallet,
    Banknote,
}

export default function Sidebar() {
    const location = useLocation()
    const { sidebarOpen, setSidebarOpen } = useAppStore()

    const navItems = [
        {
            path: '/',
            label: 'Dashboard',
            icon: Home,
            color: '#6366f1',
        },
        ...Object.entries(CATEGORY_INFO).map(([key, info]) => ({
            path: `/category/${key}`,
            label: info.name,
            icon: iconMap[info.icon] || TrendingUp,
            color: info.color,
            description: info.description,
        })),
        {
            path: '/compare',
            label: 'Compare',
            icon: Scale,
            color: '#ec4899',
            description: 'Compare any two assets',
        },
    ]

    return (
        <>
            {/* Mobile Overlay */}
            <AnimatePresence>
                {sidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <aside
                className={`
          fixed lg:relative top-16 lg:top-0 left-0 h-[calc(100vh-64px)] lg:h-full
          w-64 lg:w-60 z-40 lg:z-0 flex-shrink-0
          transition-transform duration-300 ease-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
            >
                <div className="h-full glass-dark lg:bg-transparent border-r border-white/5 overflow-y-auto">
                    <nav className="p-4 space-y-1">
                        {navItems.map((item, index) => {
                            const Icon = item.icon
                            const isActive = location.pathname === item.path

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setSidebarOpen(false)}
                                    className="block"
                                >
                                    <motion.div
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.03 }}
                                        className={`
                      relative flex items-center gap-3 px-3 py-2.5 rounded-xl
                      transition-all duration-200 group
                      ${isActive
                                                ? 'bg-white/10 text-white'
                                                : 'text-gray-400 hover:text-white hover:bg-white/5'
                                            }
                    `}
                                    >
                                        {/* Active indicator */}
                                        {isActive && (
                                            <motion.div
                                                layoutId="activeNav"
                                                className="absolute left-0 w-1 h-6 rounded-r-full"
                                                style={{ backgroundColor: item.color }}
                                            />
                                        )}

                                        {/* Icon */}
                                        <div
                                            className={`
                        w-8 h-8 rounded-lg flex items-center justify-center
                        transition-colors duration-200
                        ${isActive ? 'bg-white/10' : 'bg-white/5 group-hover:bg-white/10'}
                      `}
                                            style={isActive ? { backgroundColor: item.color + '20' } : {}}
                                        >
                                            <Icon
                                                className="w-4 h-4"
                                                style={isActive ? { color: item.color } : {}}
                                            />
                                        </div>

                                        {/* Label */}
                                        <span className="flex-1 text-sm font-medium">
                                            {item.label}
                                        </span>

                                        {/* Arrow for active */}
                                        {isActive && (
                                            <ChevronRight className="w-4 h-4 text-gray-500" />
                                        )}
                                    </motion.div>
                                </NavLink>
                            )
                        })}
                    </nav>

                    {/* Footer */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/5">
                        <div className="glass-card p-3 text-center">
                            <p className="text-xs text-gray-500">
                                Real-time market data
                            </p>
                            <div className="flex items-center justify-center gap-1 mt-1">
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                <span className="text-xs text-green-400">Connected</span>
                            </div>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    )
}
