import { createChart, ColorType, CandlestickSeries, LineSeries } from 'lightweight-charts';
import React, { useEffect, useRef } from 'react';

export const TechChart = ({ data, showSMA, showEMA, height = 400 }) => {
    const chartContainerRef = useRef();
    const chartRef = useRef();
    const seriesRef = useRef();
    const smaSeriesRef = useRef();
    const emaSeriesRef = useRef();

    // Helper to calculate Simple Moving Average
    const calculateSMA = (data, count) => {
        // data here is array of OHLC objects { time, open, high, low, close }
        if (!data || data.length < count) return [];

        const result = [];
        for (let i = count - 1; i < data.length; i++) {
            const slice = data.slice(i - count + 1, i + 1);
            const sum = slice.reduce((acc, curr) => acc + curr.close, 0);
            const avg = sum / count;
            result.push({ time: data[i].time, value: avg });
        }
        return result;
    };

    // Helper to calculate Exponential Moving Average
    const calculateEMA = (data, count) => {
        if (!data || data.length === 0) return [];

        const k = 2 / (count + 1);
        const result = [];

        // Start with SMA for first point or just first close
        let ema = data[0].close;
        result.push({ time: data[0].time, value: ema });

        for (let i = 1; i < data.length; i++) {
            const price = data[i].close;
            ema = price * k + ema * (1 - k);
            result.push({ time: data[i].time, value: ema });
        }
        return result;
    };

    useEffect(() => {
        if (!chartContainerRef.current) return;

        // Cleanup previous chart if exists (strict mode or remount)
        if (chartRef.current) {
            chartRef.current.remove();
        }

        const chart = createChart(chartContainerRef.current, {
            layout: {
                background: { type: ColorType.Solid, color: 'transparent' },
                textColor: '#9ca3af',
            },
            grid: {
                vertLines: { color: '#ffffff10' },
                horzLines: { color: '#ffffff10' },
            },
            width: chartContainerRef.current.clientWidth,
            height: height,
            timeScale: {
                timeVisible: true,
                secondsVisible: false,
                borderColor: '#ffffff20',
            },
            rightPriceScale: {
                borderColor: '#ffffff20',
            }
        });

        // Add Candlestick Series (v5 API uses addSeries)
        const candlestickSeries = chart.addSeries(CandlestickSeries, {
            upColor: '#22c55e',
            downColor: '#ef4444',
            borderVisible: false,
            wickUpColor: '#22c55e',
            wickDownColor: '#ef4444',
        });

        chartRef.current = chart;
        seriesRef.current = candlestickSeries;

        const handleResize = () => {
            if (chartContainerRef.current) {
                chart.applyOptions({ width: chartContainerRef.current.clientWidth });
            }
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            chart.remove();
            chartRef.current = null;
        };
    }, [height]); // Only re-create chart if height changes (or mount)

    // Update Data and Indicators
    useEffect(() => {
        if (!chartRef.current || !seriesRef.current || !data) return;

        // Map data to Lightweight Charts format
        // Input: { time: ISOString, price (close), open, high, low }
        // The time from backend is ISO string. convert to YYYY-MM-DD for consistency
        const formattedData = data.map(d => ({
            time: d.time.split('T')[0], // YYYY-MM-DD
            open: parseFloat(d.open),
            high: parseFloat(d.high),
            low: parseFloat(d.low),
            close: parseFloat(d.price) // backend sends 'price' as close
        })).sort((a, b) => new Date(a.time) - new Date(b.time));

        // Deduplicate
        const uniqueData = [];
        const seen = new Set();
        for (const item of formattedData) {
            if (!seen.has(item.time)) {
                seen.add(item.time);
                uniqueData.push(item);
            }
        }

        if (uniqueData.length === 0) return;

        seriesRef.current.setData(uniqueData);

        // Manage SMA Series
        if (showSMA) {
            if (!smaSeriesRef.current) {
                // v5 API: addSeries(LineSeries, options)
                smaSeriesRef.current = chartRef.current.addSeries(LineSeries, {
                    color: '#3b82f6', // blue
                    lineWidth: 2,
                    title: 'SMA 20',
                    priceLineVisible: false,
                    lastValueVisible: false,
                });
            }
            const smaData = calculateSMA(uniqueData, 20);
            smaSeriesRef.current.setData(smaData);
        } else {
            if (smaSeriesRef.current) {
                chartRef.current.removeSeries(smaSeriesRef.current);
                smaSeriesRef.current = null;
            }
        }

        // Manage EMA Series
        if (showEMA) {
            if (!emaSeriesRef.current) {
                // v5 API: addSeries(LineSeries, options)
                emaSeriesRef.current = chartRef.current.addSeries(LineSeries, {
                    color: '#eab308', // yellow
                    lineWidth: 2,
                    title: 'EMA 20',
                    priceLineVisible: false,
                    lastValueVisible: false,
                });
            }
            const emaData = calculateEMA(uniqueData, 20);
            emaSeriesRef.current.setData(emaData);
        } else {
            if (emaSeriesRef.current) {
                chartRef.current.removeSeries(emaSeriesRef.current);
                emaSeriesRef.current = null;
            }
        }

        // Fit content
        chartRef.current.timeScale().fitContent();

    }, [data, showSMA, showEMA]);

    return (
        <div ref={chartContainerRef} className="w-full relative" style={{ height }} />
    );
};
