import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useAppStore } from './store/appStore'
import Header from './components/layout/Header'
import Sidebar from './components/layout/Sidebar'
import SearchModal from './components/ui/SearchModal'
import ErrorBoundary from './components/ui/ErrorBoundary'
import Dashboard from './pages/Dashboard'
import CategoryPage from './pages/CategoryPage'
import AssetPage from './pages/AssetPage'
import ComparePage from './pages/ComparePage'

export default function App() {
    const { theme, sidebarOpen } = useAppStore()

    // Apply theme class on mount
    useEffect(() => {
        if (theme === 'light') {
            document.documentElement.classList.add('light')
        } else {
            document.documentElement.classList.remove('light')
        }
    }, [theme])

    return (
        <BrowserRouter>
            <div className={`h-screen flex flex-col overflow-hidden ${theme === 'light' ? 'light' : ''}`}>
                {/* Search Modal */}
                <SearchModal />

                {/* Header */}
                <Header />

                {/* Main Layout */}
                <div className="flex flex-1 overflow-hidden">
                    {/* Sidebar */}
                    <Sidebar />

                    {/* Main Content - Scrollable */}
                    <main
                        className={`
              flex-1 overflow-y-auto overflow-x-hidden
              p-4 lg:p-6
              transition-all duration-300
              ${sidebarOpen ? 'lg:ml-0' : 'lg:ml-0'}
            `}
                    >
                        <div className="max-w-7xl mx-auto">
                            <ErrorBoundary>
                                <Routes>
                                    <Route path="/" element={<Dashboard />} />
                                    <Route path="/category/:categoryId" element={<CategoryPage />} />
                                    <Route path="/asset/:categoryId/:symbol" element={<AssetPage />} />
                                    <Route path="/compare" element={<ComparePage />} />
                                </Routes>
                            </ErrorBoundary>
                        </div>
                    </main>
                </div>
            </div>
        </BrowserRouter>
    )
}
