import React from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import Button from './Button'

/**
 * Error Boundary component to catch and display React errors gracefully
 */
export default class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props)
        this.state = { hasError: false, error: null, errorInfo: null }
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error }
    }

    componentDidCatch(error, errorInfo) {
        console.error('ErrorBoundary caught an error:', error, errorInfo)
        this.setState({ errorInfo })
    }

    handleReset = () => {
        this.setState({ hasError: false, error: null, errorInfo: null })
        // Optionally navigate back or refresh
        if (this.props.onReset) {
            this.props.onReset()
        } else {
            window.location.reload()
        }
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-[50vh] flex items-center justify-center p-8">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass-card max-w-md text-center p-8"
                    >
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
                            <AlertTriangle className="w-8 h-8 text-red-400" />
                        </div>
                        <h2 className="text-xl font-semibold text-white mb-2">
                            Something went wrong
                        </h2>
                        <p className="text-gray-400 mb-4">
                            {this.props.fallbackMessage || 'An unexpected error occurred while loading this content.'}
                        </p>
                        {process.env.NODE_ENV === 'development' && this.state.error && (
                            <details className="text-left mb-4 p-3 bg-white/5 rounded-lg text-xs">
                                <summary className="text-gray-400 cursor-pointer hover:text-white">
                                    Error Details
                                </summary>
                                <pre className="mt-2 text-red-400 whitespace-pre-wrap overflow-auto max-h-40">
                                    {this.state.error.toString()}
                                    {this.state.errorInfo?.componentStack}
                                </pre>
                            </details>
                        )}
                        <Button
                            onClick={this.handleReset}
                            icon={<RefreshCw className="w-4 h-4" />}
                        >
                            Try Again
                        </Button>
                    </motion.div>
                </div>
            )
        }

        return this.props.children
    }
}

/**
 * Functional wrapper for easier use with hooks
 */
export function withErrorBoundary(Component, fallbackMessage) {
    return function WrappedComponent(props) {
        return (
            <ErrorBoundary fallbackMessage={fallbackMessage}>
                <Component {...props} />
            </ErrorBoundary>
        )
    }
}
