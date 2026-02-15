import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import axios from "axios"
import { Trash2, TrendingUp, TrendingDown, Star } from "lucide-react"
import { LineChart, Line, ResponsiveContainer } from 'recharts'

export default function Watchlist() {
    const navigate = useNavigate()
    const [watchlist, setWatchlist] = useState([])
    const [stockData, setStockData] = useState({})
    const [loading, setLoading] = useState(true)
    const [user, setUser] = useState(null)

    useEffect(() => {
        const userInfo = localStorage.getItem('userInfo')
        if (userInfo) {
            const u = JSON.parse(userInfo)
            setUser(u)
            fetchWatchlist(u.email)
        } else {
            setLoading(false)
        }
    }, [])

    const fetchWatchlist = async (email) => {
        try {
            const res = await axios.get(`http://localhost:5000/api/watchlist/${email}`)
            setWatchlist(res.data)

            if (res.data.length > 0) {
                fetchStockData(res.data)
            } else {
                setLoading(false)
            }
        } catch (err) {
            console.error("Failed to fetch watchlist", err)
            setLoading(false)
        }
    }

    const fetchStockData = async (items) => {
        try {
            // Fetch current data for all symbols
            // We can use the batch endpoint if available or parallel individual calls
            // Let's use parallel for now to reuse existing route
            const symbols = items.map(i => i.symbol)
            const promises = symbols.map(sym => axios.get(`http://localhost:5000/api/stocks/${sym}`))

            const results = await Promise.all(promises)
            const dataMap = {}
            results.forEach(r => {
                if (r.data) dataMap[r.data.symbol] = r.data
            })
            setStockData(dataMap)
        } catch (err) {
            console.error("Failed to fetch stock data", err)
        } finally {
            setLoading(false)
        }
    }

    const removeFromWatchlist = async (symbol) => {
        if (!user) return
        try {
            await axios.delete(`http://localhost:5000/api/watchlist/${user.email}/${symbol}`)
            setWatchlist(prev => prev.filter(i => i.symbol !== symbol))
            // Optional: remove from stockData or keep it
        } catch (err) {
            console.error("Failed to remove", err)
        }
    }

    if (!user) {
        return (
            <div className="min-h-screen bg-black text-white pt-32 px-6 text-center">
                <h2 className="text-2xl font-bold mb-4">Please Log In</h2>
                <p className="text-gray-400">You need to be logged in to view your watchlist.</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-black text-white selection:bg-green-500 selection:text-black pt-24 px-6">
            <div className="max-w-7xl mx-auto mb-12">
                <div className="flex items-center gap-3 mb-2">
                    <Star className="text-yellow-400 fill-yellow-400 w-8 h-8" />
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-200 to-yellow-600 bg-clip-text text-transparent">
                        My Watchlist
                    </h1>
                </div>
                <p className="text-gray-400">Track your favorite stocks in one place.</p>
            </div>

            {loading ? (
                <div className="max-w-7xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-48 rounded-3xl bg-zinc-900/50 border border-white/5 animate-pulse"></div>
                    ))}
                </div>
            ) : watchlist.length === 0 ? (
                <div className="max-w-7xl mx-auto text-center py-20 bg-zinc-900/30 rounded-3xl border border-dashed border-white/10">
                    <p className="text-gray-400 mb-4">Your watchlist is empty.</p>
                    <Link to="/dashboard" className="bg-white text-black px-6 py-2 rounded-lg font-bold hover:bg-gray-200 transition">
                        Explore Stocks
                    </Link>
                </div>
            ) : (
                <div className="max-w-7xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
                    {watchlist.map((item) => {
                        const data = stockData[item.symbol]
                        const isPositive = data?.change >= 0
                        return (
                            <div
                                key={item.symbol}
                                onClick={() => navigate(`/dashboard?symbol=${item.symbol}`)}
                                className="bg-zinc-900/40 border border-white/5 rounded-3xl p-6 hover:bg-zinc-900/60 transition group relative overflow-hidden cursor-pointer"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-2xl font-bold">{item.symbol.replace('.NS', '')}</h3>
                                        <p className="text-xs text-gray-500">{data?.name || "Loading..."}</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className={`px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1 ${isPositive ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-500'}`}>
                                            {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                                            {data?.percentChange?.toFixed(2)}%
                                        </div>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                removeFromWatchlist(item.symbol)
                                            }}
                                            className="p-2 bg-black/50 hover:bg-red-500/20 text-gray-400 hover:text-red-400 rounded-full transition backdrop-blur-sm border border-white/5 opacity-0 group-hover:opacity-100"
                                            title="Remove from Watchlist"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-baseline gap-2 mb-4">
                                    <span className="text-3xl font-mono font-medium">
                                        ₹{data?.price?.toLocaleString() || "---"}
                                    </span>
                                    <span className={`text-sm ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                                        {isPositive ? "+" : ""}{data?.change?.toFixed(2)}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-4 text-xs text-gray-400 pt-4 border-t border-white/5">
                                    <div>
                                        <span className="block text-gray-600 mb-1">Market Cap</span>
                                        {data?.marketCap ? `₹${(data.marketCap / 10000000).toFixed(2)}Cr` : '--'}
                                    </div>
                                    <div>
                                        <span className="block text-gray-600 mb-1">P/E Ratio</span>
                                        {data?.pe || data?.trailingPE?.toFixed(2) || '--'}
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
