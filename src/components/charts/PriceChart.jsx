import { useEffect, useRef, useState } from 'react'
import { createChart, ColorType } from 'lightweight-charts'
import { useAppStore } from '../../store/appStore'
import { CHART_COLORS } from '../../utils/constants'
import { getSmartPrecision } from '../../utils/formatters'

export default function PriceChart({
    data = [],
    type = 'area', // 'area', 'candlestick', 'line'
    height = 400,
    showVolume = false,
    currency = 'USD',
    loading = false,
    className = '',
}) {
    const containerRef = useRef(null)
    const chartRef = useRef(null)
    const seriesRef = useRef(null)
    const volumeSeriesRef = useRef(null)
    const { theme } = useAppStore()

    const colors = CHART_COLORS[theme] || CHART_COLORS.dark
    
    // Calculate smart precision based on data values
    const getDataPrecision = () => {
        if (!data.length) return 2
        const prices = data.map(d => d.close || d.value || 0).filter(v => v > 0)
        if (!prices.length) return 2
        const minPrice = Math.min(...prices)
        const maxPrice = Math.max(...prices)
        const range = maxPrice - minPrice
        // Use the smaller of: range-based or min-price-based precision
        return Math.max(getSmartPrecision(minPrice), getSmartPrecision(range / 10))
    }

    // Initialize chart
    useEffect(() => {
        if (!containerRef.current) return

        const chart = createChart(containerRef.current, {
            layout: {
                background: { type: ColorType.Solid, color: colors.background },
                textColor: colors.textColor,
            },
            grid: {
                vertLines: { color: colors.gridColor },
                horzLines: { color: colors.gridColor },
            },
            width: containerRef.current.clientWidth,
            height,
            crosshair: {
                mode: 1,
                vertLine: {
                    width: 1,
                    color: 'rgba(255, 255, 255, 0.2)',
                    style: 0,
                },
                horzLine: {
                    width: 1,
                    color: 'rgba(255, 255, 255, 0.2)',
                    style: 0,
                },
            },
            rightPriceScale: {
                borderColor: colors.gridColor,
                scaleMargins: {
                    top: 0.1,
                    bottom: showVolume ? 0.2 : 0.1,
                },
            },
            timeScale: {
                borderColor: colors.gridColor,
                timeVisible: true,
                secondsVisible: false,
            },
            handleScale: {
                axisPressedMouseMove: true,
            },
            handleScroll: {
                mouseWheel: true,
                pressedMouseMove: true,
                horzTouchDrag: true,
                vertTouchDrag: true,
            },
        })

        chartRef.current = chart

        // Handle resize
        const handleResize = () => {
            if (containerRef.current && chartRef.current) {
                chartRef.current.applyOptions({
                    width: containerRef.current.clientWidth,
                })
            }
        }

        window.addEventListener('resize', handleResize)

        return () => {
            window.removeEventListener('resize', handleResize)
            chart.remove()
        }
    }, [height, showVolume])

    // Update chart theme
    useEffect(() => {
        if (!chartRef.current) return

        chartRef.current.applyOptions({
            layout: {
                background: { type: ColorType.Solid, color: colors.background },
                textColor: colors.textColor,
            },
            grid: {
                vertLines: { color: colors.gridColor },
                horzLines: { color: colors.gridColor },
            },
        })
    }, [theme, colors])

    // Update series when data or type changes
    useEffect(() => {
        if (!chartRef.current || !data.length) return

        // Remove existing series safely
        try {
            if (seriesRef.current) {
                chartRef.current.removeSeries(seriesRef.current)
            }
        } catch (e) {
            console.warn('Could not remove series:', e)
        }
        seriesRef.current = null

        try {
            if (volumeSeriesRef.current) {
                chartRef.current.removeSeries(volumeSeriesRef.current)
            }
        } catch (e) {
            console.warn('Could not remove volume series:', e)
        }
        volumeSeriesRef.current = null

        // Calculate smart precision for price formatting
        const precision = getDataPrecision()
        const priceFormat = {
            type: 'price',
            precision: precision,
            minMove: Math.pow(10, -precision),
        }

        // Create appropriate series based on type
        let series
        const formattedData = formatDataForChart(data, type)

        switch (type) {
            case 'candlestick':
                series = chartRef.current.addCandlestickSeries({
                    upColor: colors.upColor,
                    downColor: colors.downColor,
                    borderUpColor: colors.upColor,
                    borderDownColor: colors.downColor,
                    wickUpColor: colors.upColor,
                    wickDownColor: colors.downColor,
                    priceFormat,
                })
                break

            case 'line':
                series = chartRef.current.addLineSeries({
                    color: colors.lineColor,
                    lineWidth: 2,
                    crosshairMarkerVisible: true,
                    crosshairMarkerRadius: 4,
                    priceFormat,
                })
                break

            case 'area':
            default:
                series = chartRef.current.addAreaSeries({
                    topColor: colors.areaTopColor,
                    bottomColor: colors.areaBottomColor,
                    lineColor: colors.lineColor,
                    lineWidth: 2,
                    crosshairMarkerVisible: true,
                    crosshairMarkerRadius: 4,
                    priceFormat,
                })
                break
        }

        series.setData(formattedData)
        seriesRef.current = series

        // Add volume if enabled
        if (showVolume && data.some(d => d.volume)) {
            const volumeSeries = chartRef.current.addHistogramSeries({
                color: 'rgba(99, 102, 241, 0.3)',
                priceFormat: {
                    type: 'volume',
                },
                priceScaleId: '',
                scaleMargins: {
                    top: 0.8,
                    bottom: 0,
                },
            })

            const volumeData = data
                .filter(d => d.volume)
                .map(d => ({
                    time: d.time,
                    value: d.volume,
                    color: (d.close || d.value) >= (d.open || d.value)
                        ? 'rgba(34, 197, 94, 0.3)'
                        : 'rgba(239, 68, 68, 0.3)',
                }))

            volumeSeries.setData(volumeData)
            volumeSeriesRef.current = volumeSeries
        }

        // Fit content
        chartRef.current.timeScale().fitContent()

    }, [data, type, colors, showVolume])

    // Format data based on chart type
    function formatDataForChart(rawData, chartType) {
        return rawData.map(d => {
            if (chartType === 'candlestick') {
                return {
                    time: d.time,
                    open: d.open || d.value || d.close,
                    high: d.high || d.value || d.close,
                    low: d.low || d.value || d.close,
                    close: d.close || d.value,
                }
            }
            return {
                time: d.time,
                value: d.close || d.value,
            }
        }).filter(d => d.time && (d.value !== undefined || d.close !== undefined))
    }

    if (loading) {
        return (
            <div
                className={`flex items-center justify-center bg-white/5 rounded-xl ${className}`}
                style={{ height }}
            >
                <div className="text-center">
                    <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <p className="text-sm text-gray-500">Loading chart...</p>
                </div>
            </div>
        )
    }

    if (!data.length) {
        return (
            <div
                className={`flex items-center justify-center bg-white/5 rounded-xl ${className}`}
                style={{ height }}
            >
                <p className="text-gray-500">No data available</p>
            </div>
        )
    }

    return (
        <div
            ref={containerRef}
            className={`w-full rounded-xl overflow-hidden ${className}`}
        />
    )
}
