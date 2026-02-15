import { useState, useEffect } from "react"
import axios from "axios"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { Search, Plus, X, ArrowRightLeft, TrendingUp, AlertCircle } from "lucide-react"
import { stockList } from "../data/stockList"

export default function Compare() {
    const [selectedStocks, setSelectedStocks] = useState([])
    const [searchQuery, setSearchQuery] = useState("")
    const [searchResults, setSearchResults] = useState([])
    const [stockData, setStockData] = useState({})
    const [historyData, setHistoryData] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    // Search Logic
    useEffect(() => {
        if (searchQuery.trim()) {
            const lowerQuery = searchQuery.toLowerCase()
            const matches = Object.entries(stockList)
                .map(([symbol, name]) => {
                    const s = symbol.toLowerCase()
                    const n = name.toLowerCase()
                    let score = 0
                    if (s === lowerQuery) score += 100
                    else if (s.startsWith(lowerQuery)) score += 50
                    else if (s.includes(lowerQuery)) score += 20
                    if (n === lowerQuery) score += 100
                    else if (n.startsWith(lowerQuery)) score += 40
                    else if (n.includes(lowerQuery)) score += 10
                    return { symbol, name, score }
                })
                .filter(m => m.score > 0)
                .sort((a, b) => b.score - a.score)
                .slice(0, 5)
            setSearchResults(matches)
        } else {
            setSearchResults([])
        }
    }, [searchQuery])

    const handleAddStock = (symbol, name) => {
        if (selectedStocks.find(s => s.symbol === symbol)) return
        if (selectedStocks.length >= 3) {
            alert("You can compare up to 3 stocks at a time.")
            return
        }
        setSelectedStocks([...selectedStocks, { symbol, name }])
        setSearchQuery("")
        setSearchResults([])
    }

    const handleRemoveStock = (symbol) => {
        setSelectedStocks(selectedStocks.filter(s => s.symbol !== symbol))
        // Cleanup data
        const newData = { ...stockData }
        delete newData[symbol]
        setStockData(newData)
    }

    // Fetch Data when selectedStocks updates
    useEffect(() => {
        const fetchData = async () => {
            if (selectedStocks.length === 0) {
                setStockData({})
                setHistoryData([])
                return
            }

            setLoading(true)
            setError(null)
            try {
                // 1. Fetch Current Data (Batch or Individual)
                // We'll use individual for now to reuse structure, or batch if available
                // Let's use individual for simplicity to get full details
                const symbolsToFetch = selectedStocks.filter(s => !stockData[s.symbol])

                if (symbolsToFetch.length > 0) {
                    const quotes = await Promise.all(symbolsToFetch.map(s =>
                        axios.get(`http://localhost:5000/api/stocks/${s.symbol}`).then(res => ({
                            symbol: s.symbol,
                            data: res.data
                        }))
                    ))

                    setStockData(prev => {
                        const next = { ...prev }
                        quotes.forEach(q => next[q.symbol] = q.data)
                        return next
                    })
                }

                // 2. Fetch History for Chart
                // We need normalized history for all selected stocks
                const histories = await Promise.all(selectedStocks.map(s =>
                    axios.get(`http://localhost:5000/api/stocks/${s.symbol}/history?period=1mo`)
                        .then(res => ({ symbol: s.symbol, data: res.data }))
                ))

                // Normalize/Merge History Data by Time
                // Create a map of time -> { time, SYMBOL1: price, SYMBOL2: price }
                const timeMap = {}
                histories.forEach(({ symbol, data }) => {
                    data.forEach(point => {
                        const time = new Date(point.time).toLocaleDateString() // Simple date key
                        if (!timeMap[time]) timeMap[time] = { time }
                        timeMap[time][symbol] = parseFloat(point.price)
                    })
                })
                // Convert back to array and sort
                const mergedHistory = Object.values(timeMap).sort((a, b) => new Date(a.time) - new Date(b.time))
                setHistoryData(mergedHistory)

            } catch (err) {
                console.error("Comparison fetch error:", err)
                setError("Failed to fetch comparison data.")
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [selectedStocks])

    const colors = ["#22c55e", "#3b82f6", "#a855f7"] // Green, Blue, Purple

    return (
        <div className="min-h-screen bg-black text-white selection:bg-green-500 selection:text-black pt-24 pb-12 px-6">
            <div className="fixed top-0 left-0 w-full h-96 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none -translate-y-1/2"></div>

            <div className="max-w-7xl mx-auto relative z-10">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-white bg-clip-text text-transparent mb-2">
                            Compare Stocks
                        </h1>
                        <p className="text-gray-400">Head-to-head analysis of up to 3 stocks.</p>
                    </div>

                    {/* Search Bar */}
                    <div className="relative w-full md:w-96">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-gray-500" />
                        </div>
                        <input
                            type="text"
                            className="bg-zinc-900/80 border border-white/10 text-white text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 p-3 placeholder-gray-500 transition-all focus:bg-zinc-800"
                            placeholder="Add stock to compare (e.g., RELIANCE)"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        {searchResults.length > 0 && (
                            <div className="absolute mt-2 w-full bg-zinc-900 border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50">
                                {searchResults.map((stock) => (
                                    <div
                                        key={stock.symbol}
                                        onClick={() => handleAddStock(stock.symbol, stock.name)}
                                        className="px-4 py-3 hover:bg-white/5 cursor-pointer flex justify-between items-center transition"
                                    >
                                        <div>
                                            <div className="font-bold text-white">{stock.symbol.replace('.NS', '')}</div>
                                            <div className="text-xs text-gray-400">{stock.name}</div>
                                        </div>
                                        <Plus size={16} className="text-blue-400" />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {selectedStocks.length === 0 ? (
                    <div className="bg-zinc-900/30 border border-white/5 rounded-3xl p-12 text-center">
                        <div className="w-20 h-20 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                            <ArrowRightLeft className="w-10 h-10 text-blue-400" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">Start Comparing</h3>
                        <p className="text-gray-400 max-w-md mx-auto">
                            Search and add stocks to visualize their performance and fundamentals side-by-side.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                        {/* Comparison Table - Spans 3 cols or wraps */}
                        <div className="lg:col-span-3 bg-zinc-900/50 border border-white/10 rounded-3xl overflow-hidden backdrop-blur-xl">
                            <div className="p-6 border-b border-white/5">
                                <h3 className="text-xl font-bold">Fundamental Comparison</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="text-gray-400 text-sm uppercase tracking-wider bg-white/5">
                                            <th className="p-6 font-semibold border-r border-white/5 w-1/4">Metric</th>
                                            {selectedStocks.map((s, idx) => (
                                                <th key={s.symbol} className="p-6 font-bold text-white border-r border-white/5 min-w-[200px] relative">
                                                    <div className="flex justify-between items-start">
                                                        <span>{s.symbol.replace('.NS', '')}</span>
                                                        <button
                                                            onClick={() => handleRemoveStock(s.symbol)}
                                                            className="text-gray-500 hover:text-red-400 transition"
                                                        >
                                                            <X size={16} />
                                                        </button>
                                                    </div>
                                                    <div className="text-xs text-gray-500 font-normal mt-1">{s.name}</div>
                                                    <div className={`mt-2 h-1 w-full rounded-full`} style={{ backgroundColor: colors[idx] }}></div>
                                                </th>
                                            ))}
                                            {selectedStocks.length < 3 && (
                                                <th className="p-6 text-center text-gray-600 border-dashed border-2 border-white/5">
                                                    <span className="text-xs">Add another to compare</span>
                                                </th>
                                            )}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {[
                                            { label: "Price", key: "price", format: v => `₹${v?.toLocaleString()}` },
                                            {
                                                label: "Change", key: "change", format: (v, item) =>
                                                    <span className={v >= 0 ? "text-green-400" : "text-red-400"}>
                                                        {v > 0 ? "+" : ""}{v?.toFixed(2)} ({item.percentChange?.toFixed(2)}%)
                                                    </span>
                                            },
                                            { label: "Market Cap", key: "marketCap", format: v => v ? `₹${(v / 10000000).toFixed(2)} Cr` : 'N/A' },
                                            { label: "P/E Ratio", key: "trailingPE", format: v => v?.toFixed(2) || 'N/A' },
                                            { label: "52W High", key: "fiftyTwoWeekHigh", format: v => `₹${v?.toLocaleString()}` },
                                            { label: "52W Low", key: "fiftyTwoWeekLow", format: v => `₹${v?.toLocaleString()}` },
                                            { label: "Sector", key: "sector", format: v => v || 'N/A' },
                                            { label: "Prev Close", key: "prevClose", format: v => `₹${v?.toLocaleString()}` },
                                        ].map((row) => (
                                            <tr key={row.key} className="hover:bg-white/5 transition">
                                                <td className="p-6 font-medium text-gray-300 border-r border-white/5">{row.label}</td>
                                                {selectedStocks.map(s => {
                                                    const data = stockData[s.symbol] || {}
                                                    return (
                                                        <td key={`${s.symbol}-${row.key}`} className="p-6 text-white border-r border-white/5 font-mono">
                                                            {data.price ? (
                                                                row.format(data[row.key], data)
                                                            ) : (
                                                                <div className="h-4 w-20 bg-white/10 rounded animate-pulse"></div>
                                                            )}
                                                        </td>
                                                    )
                                                })}
                                                {selectedStocks.length < 3 && <td className="p-6"></td>}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Performance Chart */}
                        {loading ? (
                            <div className="lg:col-span-3 h-96 bg-zinc-900/50 border border-white/10 rounded-3xl flex items-center justify-center">
                                <span className="animate-pulse text-blue-400">Loading Comparison Data...</span>
                            </div>
                        ) : (
                            <div className="lg:col-span-3 bg-zinc-900/50 border border-white/10 rounded-3xl p-6 backdrop-blur-xl">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="text-xl font-bold flex items-center gap-2">
                                        <TrendingUp className="w-5 h-5 text-blue-400" />
                                        Performance Comparison (1 Month)
                                    </h3>
                                </div>
                                <div className="h-96 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={historyData}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                                            <XAxis
                                                dataKey="time"
                                                stroke="#666"
                                                tick={{ fill: '#666', fontSize: 12 }}
                                                tickLine={false}
                                            />
                                            <YAxis
                                                stroke="#666"
                                                tick={{ fill: '#666', fontSize: 12 }}
                                                tickLine={false}
                                                domain={['auto', 'auto']}
                                            />
                                            <Tooltip
                                                contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '0.75rem' }}
                                                itemStyle={{ color: '#fff' }}
                                            />
                                            <Legend />
                                            {selectedStocks.map((s, idx) => (
                                                <Line
                                                    key={s.symbol}
                                                    type="monotone"
                                                    dataKey={s.symbol}
                                                    stroke={colors[idx]}
                                                    strokeWidth={2}
                                                    dot={false}
                                                    activeDot={{ r: 6 }}
                                                    name={s.symbol.replace('.NS', '')}
                                                    connectNulls
                                                />
                                            ))}
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        )}

                    </div>
                )}
            </div>
        </div>
    )
}
