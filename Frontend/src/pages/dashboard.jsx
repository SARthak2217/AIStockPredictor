import { useState, useEffect } from "react"
import { useSearchParams } from "react-router-dom"
import axios from "axios"
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts'
import {
    TrendingUp, TrendingDown, Clock, Search, Bell, Menu, Settings, LogOut, ChevronDown, X, Star,
    Activity, Layers
} from "lucide-react"
import { TechChart } from "../components/TechChart"

// Initial Watchlist (Indian Market Focus)
const initialWatchlist = [
    { symbol: "RELIANCE.NS", name: "Reliance Industries" },
    { symbol: "TCS.NS", name: "Tata Consultancy Services" },
    { symbol: "HDFCBANK.NS", name: "HDFC Bank" },
    { symbol: "INFY.NS", name: "Infosys" },
    { symbol: "ICICIBANK.NS", name: "ICICI Bank" },
    { symbol: "SBIN.NS", name: "State Bank of India" },
]

import { stockList } from "../data/stockList" // Importing the comprehensive list

export default function Dashboard() {
    // ... (omitting unchanged parts for brevity in tool call logic, providing chunks)

    const [selectedStock, setSelectedStock] = useState(initialWatchlist[0])
    const [stockHistory, setStockHistory] = useState([])
    const [currentData, setCurrentData] = useState(null)
    const [prediction, setPrediction] = useState(null)
    const [timeRange, setTimeRange] = useState('1mo') // Default to 1 month matching API default
    const [searchQuery, setSearchQuery] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [recentSearches, setRecentSearches] = useState([])

    // Chart State
    const [chartType, setChartType] = useState('candle') // 'candle' or 'area'
    const [showSMA, setShowSMA] = useState(false)
    const [showEMA, setShowEMA] = useState(false)

    // Buy Modal State
    const [showBuyModal, setShowBuyModal] = useState(false)
    const [buyQty, setBuyQty] = useState(1)

    // URL Params for Deep Linking
    const [searchParams] = useSearchParams()

    useEffect(() => {
        const symbolParam = searchParams.get('symbol')
        if (symbolParam) {
            // Find name from stockList if possible, else use symbol or a placeholder
            // We need to import stockList which is already imported.
            // selectedStock state expects { symbol, name }
            const stockName = stockList[symbolParam] || symbolParam
            setSelectedStock({ symbol: symbolParam, name: stockName })
        }
    }, [searchParams])

    // Load recent searches on mount
    useEffect(() => {
        const saved = localStorage.getItem('recentSearches')
        if (saved) {
            setRecentSearches(JSON.parse(saved))
        }
    }, [])

    // Fetch Stock Data
    useEffect(() => {
        const fetchStockData = async () => {
            setLoading(true)
            setError(null)
            setPrediction(null)
            try {
                const symbol = selectedStock.symbol

                // Parallel Fetch: Quote + History + Prediction
                const [quoteRes, historyRes, predictRes] = await Promise.all([
                    axios.get(`http://localhost:5000/api/stocks/${symbol}`),
                    axios.get(`http://localhost:5000/api/stocks/${symbol}/history?period=${timeRange.toLowerCase()}`),
                    axios.get(`http://localhost:5000/api/stocks/${symbol}/predict`).catch(err => ({ data: null }))
                ])

                setCurrentData(quoteRes.data)
                setStockHistory(historyRes.data)
                setPrediction(predictRes.data)

            } catch (err) {
                console.error("Error fetching stock data:", err)
                setError("Failed to load stock data. Please checking the symbol or try again.")
                setCurrentData(null)
                setStockHistory([])
            } finally {
                setLoading(false)
            }
        }

        fetchStockData()
    }, [selectedStock, timeRange])

    // Watchlist Logic
    const [isInWatchlist, setIsInWatchlist] = useState(false)
    const [myWatchlist, setMyWatchlist] = useState([])

    // Fetch Watchlist on Mount
    useEffect(() => {
        const fetchWatchlist = async () => {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'))
            if (!userInfo) return

            try {
                const res = await axios.get(`http://localhost:5000/api/watchlist/${userInfo.email}`)
                setMyWatchlist(res.data)
            } catch (err) {
                console.error("Failed to fetch watchlist status")
            }
        }
        fetchWatchlist()
    }, [])

    // Update isInWatchlist when selectedStock or myWatchlist changes
    useEffect(() => {
        if (myWatchlist.length > 0 && selectedStock) {
            const exists = myWatchlist.some(item => item.symbol === selectedStock.symbol)
            setIsInWatchlist(exists)
        } else {
            setIsInWatchlist(false)
        }
    }, [selectedStock, myWatchlist])

    const toggleWatchlist = async () => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'))
        if (!userInfo) {
            alert("Please login to use watchlist")
            return
        }

        try {
            if (isInWatchlist) {
                // Remove
                await axios.delete(`http://localhost:5000/api/watchlist/${userInfo.email}/${selectedStock.symbol}`)
                setMyWatchlist(prev => prev.filter(item => item.symbol !== selectedStock.symbol))
                setIsInWatchlist(false)
            } else {
                // Add
                const res = await axios.post(`http://localhost:5000/api/watchlist`, {
                    userId: userInfo.email,
                    symbol: selectedStock.symbol
                })
                setMyWatchlist(prev => [...prev, res.data])
                setIsInWatchlist(true)
            }
        } catch (err) {
            console.error("Watchlist action failed", err)
            alert("Failed to update watchlist")
        }
    }

    // knownStockNames is now replaced by stockList imported from data folder

    const [filteredStocks, setFilteredStocks] = useState([])
    const [showSuggestions, setShowSuggestions] = useState(false)

    // Handle Input Change for Autocomplete
    const handleSearchChange = (e) => {
        const query = e.target.value
        setSearchQuery(query)

        if (query.trim()) {
            const lowerQuery = query.toLowerCase()

            const matches = Object.entries(stockList) // Use the imported full list
                .map(([symbol, name]) => {
                    const s = symbol.toLowerCase()
                    const n = name.toLowerCase()

                    // Refined "Word-Boundary" Relevance Scoring
                    let score = 0

                    // 1. Exact or Start-of-Symbol Match
                    if (s === lowerQuery) score = 100
                    else if (s.startsWith(lowerQuery)) score = 90

                    // 2. Start-of-Name Match (e.g. "Tata" -> "Tata Motors")
                    else if (n.startsWith(lowerQuery)) score = 80

                    // 3. Any Word Match (Regex Boundary) - Safe "Related Word" Search
                    // Matches "Silver" in "Tata Silver"
                    // Does NOT match "Hin" in "Mahindra"
                    else if (new RegExp(`\\b${lowerQuery}`).test(n)) {
                        score = 70
                    }

                    return { symbol, name, score }
                })
                .filter(item => item.score > 0) // Strictly filter by relevance scores
                .sort((a, b) => b.score - a.score) // Sort by score descending
                .slice(0, 10) // Show up to 10 results

            setFilteredStocks(matches)
            setShowSuggestions(true)
        } else {
            setShowSuggestions(false)
        }
    }

    // Handle Selecting a Suggestion
    const handleSelectStock = (stock) => {
        setSearchQuery("") // Clear input
        setShowSuggestions(false)

        // Use existing search logic structure
        const newStock = {
            symbol: stock.symbol,
            name: stock.name
        }

        setSelectedStock(newStock)

        // Update Recent Searches
        setRecentSearches(prev => {
            const unique = [newStock, ...prev.filter(s => s.symbol !== newStock.symbol)].slice(0, 5)
            localStorage.setItem('recentSearches', JSON.stringify(unique))
            return unique
        })
    }

    // Existing Handle Search (Enter Key / Click)
    const handleSearch = (e) => {
        if ((e.key === 'Enter' || e.type === 'click') && searchQuery.trim()) {
            let symbol = searchQuery.toUpperCase()
            // Default to NSE if no exchange specified
            if (!symbol.includes('.') && !symbol.includes('-')) {
                symbol += '.NS'
            }

            // Try to find name in local map, else default to symbol
            const name = stockList[symbol] || symbol

            // Optimistically set selected stock to trigger fetch
            const newStock = { symbol: symbol, name: name }
            setSelectedStock(newStock)
            setSearchQuery("")
            setShowSuggestions(false)

            // Update Recent Searches
            setRecentSearches(prev => {
                const unique = [newStock, ...prev.filter(s => s.symbol !== symbol)].slice(0, 5)
                localStorage.setItem('recentSearches', JSON.stringify(unique))
                return unique
            })
        }
    }

    // Helper to format large numbers
    const formatNumber = (num) => {
        if (!num) return "N/A"
        if (num >= 1e12) return (num / 1e12).toFixed(2) + 'T'
        if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B'
        if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M'
        return num.toLocaleString()
    }

    // Analysis Modal State
    const [showAnalysis, setShowAnalysis] = useState(false)

    return (
        <div className="flex h-screen bg-black text-white selection:bg-green-500 selection:text-black overflow-hidden relative">

            {/* Analysis Modal */}
            {showAnalysis && (
                <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="bg-zinc-900 border border-white/10 rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-8 shadow-2xl relative animate-in fade-in zoom-in duration-200">
                        <button
                            onClick={() => setShowAnalysis(false)}
                            className="absolute top-6 right-6 p-2 bg-white/5 hover:bg-white/10 rounded-full transition"
                        >
                            <X className="w-5 h-5 text-gray-400" />
                        </button>

                        <div className="mb-8">
                            <h2 className="text-3xl font-bold mb-2 flex items-center gap-3">
                                <TrendingUp className="text-green-500" />
                                AI Investment Analysis
                            </h2>
                            <p className="text-gray-400">Deep dive for {stockList[selectedStock.symbol] || selectedStock.name}</p>
                        </div>

                        {prediction && currentData ? (
                            <div className="space-y-8">
                                {/* Main AI Verdict */}
                                <div className="p-6 bg-gradient-to-r from-green-500/10 to-blue-500/10 border border-green-500/20 rounded-2xl flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-400 text-sm uppercase tracking-wider font-semibold mb-1">AI Recommendation</p>
                                        <div className={`text-4xl font-bold ${prediction.trend === 'UP' ? 'text-green-400' : 'text-red-400'}`}>
                                            {prediction.trend === 'UP' ? 'STRONG BUY' : 'SELL'}
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-3xl font-bold text-white">{prediction.confidence}%</div>
                                        <p className="text-gray-500 text-sm">Confidence Score</p>
                                    </div>
                                </div>

                                {/* Fundamental Data Grid */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                                        <p className="text-gray-500 text-xs uppercase mb-1">P/E Ratio</p>
                                        <div className="text-xl font-bold text-white">{currentData.trailingPE?.toFixed(2) || "N/A"}</div>
                                    </div>
                                    <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                                        <p className="text-gray-500 text-xs uppercase mb-1">EPS (TTM)</p>
                                        <div className="text-xl font-bold text-white">{currentData.eps?.toFixed(2) || "N/A"}</div>
                                    </div>
                                    <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                                        <p className="text-gray-500 text-xs uppercase mb-1">Price to Book</p>
                                        <div className="text-xl font-bold text-white">{currentData.priceToBook?.toFixed(2) || "N/A"}</div>
                                    </div>
                                    <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                                        <p className="text-gray-500 text-xs uppercase mb-1">Dividend Yield</p>
                                        <div className="text-xl font-bold text-white">
                                            {currentData.dividendYield ? (currentData.dividendYield * 100).toFixed(2) + '%' : "N/A"}
                                        </div>
                                    </div>
                                </div>

                                {/* 52-Week Range */}
                                <div className="p-6 bg-black/40 rounded-xl border border-white/5">
                                    <div className="flex justify-between items-end mb-4">
                                        <div>
                                            <p className="text-gray-500 text-xs uppercase mb-1">52-Week Range</p>
                                            <div className="text-2xl font-bold text-white">
                                                {formatNumber(currentData.fiftyTwoWeekLow)} - {formatNumber(currentData.fiftyTwoWeekHigh)}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-gray-500 text-xs uppercase mb-1">Current</p>
                                            <div className="text-xl font-bold text-green-400">{currentData.price?.toFixed(2)}</div>
                                        </div>
                                    </div>

                                    {/* Range Bar */}
                                    <div className="w-full h-3 bg-white/10 rounded-full relative">
                                        {/* Marker for Current Price */}
                                        <div
                                            className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-green-500 rounded-full border-2 border-black shadow-lg"
                                            style={{
                                                left: `${Math.min(100, Math.max(0, ((currentData.price - currentData.fiftyTwoWeekLow) / (currentData.fiftyTwoWeekHigh - currentData.fiftyTwoWeekLow)) * 100))}%`
                                            }}
                                        ></div>
                                    </div>
                                    <div className="flex justify-between mt-2 text-xs text-gray-500">
                                        <span>Low: {currentData.fiftyTwoWeekLow}</span>
                                        <span>High: {currentData.fiftyTwoWeekHigh}</span>
                                    </div>
                                </div>

                                {/* Volume Analysis */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                                        <p className="text-gray-500 text-xs uppercase mb-1">Volume (Today)</p>
                                        <div className="text-xl font-bold text-white">{formatNumber(currentData.volume)}</div>
                                    </div>
                                    <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                                        <p className="text-gray-500 text-xs uppercase mb-1">Avg Volume (3M)</p>
                                        <div className="text-xl font-bold text-white">{formatNumber(currentData.averageVolume)}</div>
                                    </div>
                                </div>

                            </div>
                        ) : (
                            <div className="text-center py-12 text-gray-500">
                                <div className="animate-spin w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                                Fetching market data...
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Sidebar */}
            <aside className="w-80 bg-zinc-900/50 border-r border-white/5 flex flex-col hidden md:flex backdrop-blur-xl">
                <div className="p-6 border-b border-white/5">
                    <div className="flex items-center gap-2 mb-6 text-green-400 font-bold text-xl">
                        <TrendingUp size={24} />
                        <span>StockAI</span>
                    </div>

                    <div className="relative z-50">
                        <input
                            className="w-full bg-black/40 border border-white/10 rounded-lg py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-green-500/50 transition"
                            placeholder="Search symbol (e.g. RELIANCE)..."
                            value={searchQuery} // Ensure query displayed is what user typed
                            onChange={handleSearchChange}
                            onKeyDown={handleSearch}
                            onFocus={() => searchQuery.trim() && setShowSuggestions(true)}
                            // Delay blur to allow click on suggestion
                            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                        />
                        <Search
                            className="absolute left-3 top-2.5 text-gray-500 w-4 h-4 cursor-pointer hover:text-white transition"
                            onClick={handleSearch}
                        />

                        {/* Autocomplete Dropdown */}
                        {showSuggestions && filteredStocks.length > 0 && (
                            <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-900 border border-white/10 rounded-xl shadow-2xl overflow-hidden max-h-60 overflow-y-auto">
                                {filteredStocks.map(stock => (
                                    <div
                                        key={stock.symbol}
                                        className="px-4 py-3 hover:bg-white/5 cursor-pointer flex justify-between items-center transition group"
                                        onClick={() => handleSelectStock(stock)}
                                    >
                                        <div className="flex flex-col">
                                            <span className="text-sm font-bold text-white group-hover:text-green-400 transition">{stock.symbol.replace('.NS', '')}</span>
                                            <span className="text-xs text-gray-500">{stock.name}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto py-4">
                    <h3 className="px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Popular Assets</h3>
                    <div className="space-y-1 px-3">
                        {initialWatchlist.map(stock => (
                            <div
                                key={stock.symbol}
                                onClick={() => setSelectedStock(stock)}
                                className={`p-3 rounded-xl cursor-pointer transition-all ${selectedStock.symbol === stock.symbol ? 'bg-green-500/10 border border-green-500/20' : 'hover:bg-white/5 border border-transparent'}`}
                            >
                                <div className="flex justify-between items-center mb-1">
                                    <span className="font-bold">{stock.symbol.replace('.NS', '')}</span>
                                    {/* Simplified watchlist item since we don't have live data for ALL watchlist items at once yet */}
                                    <span className="text-gray-400 text-xs">View</span>
                                </div>
                                <div className="text-xs text-gray-500">{stock.name}</div>
                            </div>
                        ))}
                    </div>

                    {/* Recent Searches Section */}
                    {recentSearches.length > 0 && (
                        <>
                            <h3 className="px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 mt-6">Recent Searches</h3>
                            <div className="space-y-1 px-3">
                                {recentSearches.map(stock => (
                                    <div
                                        key={stock.symbol}
                                        onClick={() => setSelectedStock(stock)}
                                        className={`p-3 rounded-xl cursor-pointer transition-all ${selectedStock.symbol === stock.symbol ? 'bg-green-500/10 border border-green-500/20' : 'hover:bg-white/5 border border-transparent'}`}
                                    >
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="font-bold">{stock.symbol.replace('.NS', '')}</span>
                                            <Clock className="w-3 h-3 text-gray-500" />
                                        </div>
                                        <div className="text-xs text-gray-500">{stock.name}</div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                <div className="p-4 border-t border-white/5">
                    {/* Profile section removed as per user request */}
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative pt-20">
                {/* Background Gradients */}
                <div className="absolute top-0 left-0 w-full h-96 bg-green-500/5 rounded-full blur-[100px] pointer-events-none -translate-y-1/2"></div>

                {/* Header */}
                <header className="px-8 py-5 border-b border-white/5 flex justify-between items-center backdrop-blur-md bg-black/20 z-20">
                    <div>
                        <h1 className="text-2xl font-bold flex items-center gap-3">
                            {selectedStock.symbol.replace('.NS', '')}
                            <span className="text-sm font-normal text-gray-400 bg-white/5 px-2 py-0.5 rounded border border-white/10 uppercase">
                                {currentData?.currency || "USD"}
                            </span>
                        </h1>
                        <p className="text-gray-200 text-lg font-medium mt-1">{stockList[selectedStock.symbol] || currentData?.name || selectedStock.name}</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 text-sm text-green-400 bg-green-900/20 px-3 py-1.5 rounded-full border border-green-500/20">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                            Data Live
                        </div>

                        <button
                            onClick={() => setShowBuyModal(true)}
                            className="bg-green-500 hover:bg-green-400 text-black px-4 py-2 rounded-lg font-bold text-sm transition flex items-center gap-2"
                        >
                            <TrendingUp className="w-4 h-4" />
                            Buy
                        </button>

                        <button
                            onClick={toggleWatchlist}
                            className={`px-4 py-2 rounded-lg font-bold text-sm transition flex items-center gap-2 border ${isInWatchlist
                                ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/50 hover:bg-yellow-500/20'
                                : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10 hover:text-white'
                                }`}
                        >
                            <Star className={`w-4 h-4 ${isInWatchlist ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                            {isInWatchlist ? 'Watchlisted' : 'Add to Watchlist'}
                        </button>
                    </div>
                </header>

                {/* Dashboard Content */}
                <div className="flex-1 overflow-y-auto p-8">

                    {error && (
                        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    {loading && !currentData ? (
                        <div className="flex justify-center items-center h-64 text-green-500 animate-pulse">
                            Loading Market Data...
                        </div>
                    ) : (
                        <>
                            {/* Top Stats */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                                <StatCard
                                    title="Current Price"
                                    value={currentData ? `${currentData.currency === 'INR' ? '₹' : '$'}${currentData.price?.toFixed(2)}` : "---"}
                                    change={currentData?.percentChange}
                                    isUp={(currentData?.percentChange || 0) >= 0}
                                />
                                <StatCard
                                    title="Day High"
                                    value={currentData ? currentData.high?.toFixed(2) : "---"}
                                    change={null}
                                    isUp={true}
                                />
                                <StatCard
                                    title="Market Cap"
                                    value={currentData ? formatNumber(currentData.marketCap) : "---"}
                                    change={null}
                                    isUp={true}
                                />
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                                {/* Main Chart Section */}
                                <div className="lg:col-span-2 bg-zinc-900/30 border border-white/5 rounded-2xl p-6 backdrop-blur-sm">
                                    <div className="flex flex-col gap-4 mb-6">
                                        <h3 className="font-bold text-lg">
                                            {stockList[selectedStock.symbol] || currentData?.name || selectedStock.name || "Stock"}
                                        </h3>

                                        <div className="flex flex-wrap gap-2 items-center justify-between w-full">
                                            <div className="flex gap-2 items-center">
                                                {/* Chart Type Toggle */}
                                                <div className="flex bg-black/40 rounded-lg p-1 border border-white/5 items-center">
                                                    <button
                                                        onClick={() => setChartType('area')}
                                                        className={`px-3 py-1 rounded-md text-xs font-bold transition ${chartType === 'area' ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-white'}`}
                                                    >
                                                        Area
                                                    </button>
                                                    <button
                                                        onClick={() => setChartType('candle')}
                                                        className={`px-3 py-1 rounded-md text-xs font-bold transition ${chartType === 'candle' ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-white'}`}
                                                    >
                                                        Candle
                                                    </button>
                                                </div>

                                                {/* Indicators (Only for Candle) */}
                                                {chartType === 'candle' && (
                                                    <div className="flex bg-black/40 rounded-lg p-1 border border-white/5 items-center">
                                                        <button
                                                            onClick={() => setShowSMA(!showSMA)}
                                                            className={`px-3 py-1 rounded-md text-xs font-bold transition flex items-center gap-1 ${showSMA ? 'bg-blue-500/20 text-blue-400' : 'text-gray-500 hover:text-white'}`}
                                                        >
                                                            <Activity className="w-3 h-3" /> SMA
                                                        </button>
                                                        <div className="w-px h-3 bg-white/10 mx-1"></div>
                                                        <button
                                                            onClick={() => setShowEMA(!showEMA)}
                                                            className={`px-3 py-1 rounded-md text-xs font-bold transition flex items-center gap-1 ${showEMA ? 'bg-yellow-500/20 text-yellow-400' : 'text-gray-500 hover:text-white'}`}
                                                        >
                                                            <Layers className="w-3 h-3" /> EMA
                                                        </button>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Time Range */}
                                            <div className="flex bg-black/40 rounded-lg p-1 border border-white/5">
                                                {['1d', '5d', '1mo', '6mo', '1y'].map(tab => (
                                                    <button
                                                        key={tab}
                                                        onClick={() => setTimeRange(tab)}
                                                        className={`px-3 py-1 rounded-md text-xs font-medium transition uppercase ${timeRange === tab ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-white'}`}
                                                    >
                                                        {tab}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="h-96 w-full relative group">
                                        {/* Chart Rendering */}
                                        {stockHistory.length > 0 ? (
                                            chartType === 'candle' ? (
                                                <TechChart
                                                    data={stockHistory}
                                                    showSMA={showSMA}
                                                    showEMA={showEMA}
                                                    height={384} // h-96 = 24rem = 384px
                                                />
                                            ) : (
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <AreaChart data={stockHistory}>
                                                        <defs>
                                                            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                                                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                                                                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                                            </linearGradient>
                                                        </defs>
                                                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                                                        <XAxis
                                                            dataKey="time"
                                                            stroke="#6b7280"
                                                            fontSize={10}
                                                            tickLine={false}
                                                            axisLine={false}
                                                            tickFormatter={(str) => {
                                                                const date = new Date(str);
                                                                return timeRange === '1d'
                                                                    ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                                                    : date.toLocaleDateString([], { month: 'short', day: 'numeric' })
                                                            }}
                                                        />
                                                        <YAxis stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
                                                        <Tooltip
                                                            contentStyle={{ backgroundColor: '#000', border: '1px solid #ffffff20', borderRadius: '8px' }}
                                                            itemStyle={{ color: '#22c55e' }}
                                                            labelFormatter={(str) => new Date(str).toLocaleString()}
                                                        />
                                                        <Area type="monotone" dataKey="price" stroke="#22c55e" strokeWidth={2} fillOpacity={1} fill="url(#colorPrice)" />
                                                    </AreaChart>
                                                </ResponsiveContainer>
                                            )
                                        ) : (
                                            <div className="h-full flex items-center justify-center text-gray-500">
                                                No chart data available
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* AI Prediction Card */}
                                <div className="bg-gradient-to-br from-zinc-900/80 to-black border border-white/10 rounded-2xl p-6 flex flex-col relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2"></div>

                                    <div className="flex items-center gap-2 mb-6">
                                        <div className="p-2 bg-green-500/10 rounded-lg">
                                            <TrendingUp className="w-5 h-5 text-green-400" />
                                        </div>
                                        <h3 className="font-bold text-lg">AI Prediction</h3>
                                    </div>

                                    {prediction ? (
                                        <>
                                            <div className="flex-1 flex flex-col justify-center items-center text-center my-4">
                                                <div className={`text-5xl font-bold mb-2 ${prediction.trend === 'UP' ? 'text-green-500' : 'text-red-500'}`}>
                                                    {prediction.trend === 'UP' ? 'Buy' : 'Sell'}
                                                </div>
                                                <div className="flex items-center gap-2 text-green-400 bg-green-900/20 px-3 py-1 rounded-full text-sm font-medium">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                                                    {prediction.confidence}% Confidence
                                                </div>
                                            </div>

                                            <div className="space-y-4 mt-6">
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-400">Predicted Price</span>
                                                    <span className="text-white font-medium">{currentData?.currency === 'INR' ? '₹' : '$'}{prediction.predicted_price}</span>
                                                </div>
                                                <div className="w-full bg-white/5 rounded-full h-1.5">
                                                    <div className={`h-1.5 rounded-full ${prediction.trend === 'UP' ? 'bg-green-500' : 'bg-red-500'}`} style={{ width: `${prediction.confidence}%` }}></div>
                                                </div>
                                                <div className="flex justify-between text-xs text-gray-500 mt-1">
                                                    <span>Based on Linear Regression</span>
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="flex-1 flex flex-col justify-center items-center text-center my-4 opacity-50">
                                            <div className="text-xl font-bold text-white mb-2">Analyzing...</div>
                                        </div>
                                    )}

                                    <button
                                        onClick={() => setShowAnalysis(true)}
                                        className="w-full mt-8 bg-white text-black font-bold py-3 rounded-xl hover:bg-gray-200 transition"
                                    >
                                        View Full Analysis
                                    </button>
                                </div>

                            </div>
                        </>
                    )}
                </div>
            </main>

            {/* Buy Modal */}
            {showBuyModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold">Buy {selectedStock.symbol.replace('.NS', '')}</h2>
                            <button onClick={() => setShowBuyModal(false)} className="p-1 hover:bg-white/5 rounded-full transition">
                                <X className="w-5 h-5 text-gray-400" />
                            </button>
                        </div>

                        <div className="mb-6 flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                            <span className="text-gray-400 text-sm">Current Price</span>
                            <span className="text-xl font-bold text-white">
                                {currentData ? (currentData.currency === 'INR' ? '₹' : '$') + currentData.price?.toFixed(2) : "---"}
                            </span>
                        </div>

                        <form onSubmit={(e) => {
                            e.preventDefault();
                            // Handle Buy Logic here (Reuse logic from portfolio or creating a shared helper would be better, but implementing direct axios here for speed)
                            const buyStock = async () => {
                                try {
                                    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                                    if (!userInfo) { alert("Please login"); return; }

                                    await axios.post('http://localhost:5000/api/portfolio/buy', {
                                        email: userInfo.email,
                                        symbol: selectedStock.symbol, // Backend needs full symbol with .NS
                                        name: stockList[selectedStock.symbol] || selectedStock.name,
                                        quantity: Number(buyQty),
                                        price: currentData ? currentData.price : 0
                                    });
                                    alert(`Successfully bought ${buyQty} shares of ${selectedStock.symbol.replace('.NS', '')}!`);
                                    setShowBuyModal(false);
                                } catch (err) {
                                    alert("Purchase failed: " + err.message);
                                }
                            };
                            buyStock();
                        }} className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Quantity</label>
                                <input
                                    type="number"
                                    className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-green-500/50"
                                    min="1"
                                    value={buyQty}
                                    onChange={e => setBuyQty(Number(e.target.value))}
                                    autoFocus
                                />
                            </div>

                            <div className="pt-2">
                                <div className="flex justify-between text-sm text-gray-400 mb-4">
                                    <span>Total Cost</span>
                                    <span className="text-white font-bold">
                                        {currentData ? (currentData.currency === 'INR' ? '₹' : '$') + (currentData.price * buyQty).toFixed(2) : "---"}
                                    </span>
                                </div>
                                <button
                                    type="submit"
                                    className="w-full py-3 rounded-xl bg-green-500 hover:bg-green-400 text-black font-bold transition"
                                >
                                    Confirm Purchase
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )
            }

        </div >
    )
}

function StatCard({ title, value, change, isUp }) {
    return (
        <div className="bg-zinc-900/30 border border-white/5 rounded-xl p-5 backdrop-blur-sm">
            <p className="text-gray-400 text-sm mb-1">{title}</p>
            <div className="flex items-baseline gap-3">
                <h3 className="text-2xl font-bold">{value}</h3>
                {change !== null && (
                    <span className={`text-sm font-medium flex items-center ${isUp ? 'text-green-400' : 'text-red-400'}`}>
                        {isUp ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                        {Math.abs(change).toFixed(2)}%
                    </span>
                )}
            </div>
        </div>
    )
}
