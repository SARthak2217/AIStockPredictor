import { useState, useEffect } from "react"
import axios from "axios"
import { TrendingUp, TrendingDown, Plus, Trash2, DollarSign, PieChart as PieIcon, Activity } from "lucide-react"

export default function Portfolio() {
    const [holdings, setHoldings] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [user, setUser] = useState(null)

    // Add Stock Modal State
    const [showAddModal, setShowAddModal] = useState(false)
    const [newStockSymbol, setNewStockSymbol] = useState("")
    const [newStockName, setNewStockName] = useState("")
    const [newStockQty, setNewStockQty] = useState(1)
    const [newStockPrice, setNewStockPrice] = useState("")

    // Live Prices State
    const [livePrices, setLivePrices] = useState({})
    const [lastUpdated, setLastUpdated] = useState(null)

    useEffect(() => {
        const userInfo = localStorage.getItem('userInfo')
        if (userInfo) {
            const parsedUser = JSON.parse(userInfo)
            setUser(parsedUser)
            fetchPortfolio(parsedUser.email)
        }
    }, [])

    const fetchPortfolio = async (email) => {
        try {
            setLoading(true)
            const response = await axios.get(`http://localhost:5000/api/portfolio/${email}`)
            setHoldings(response.data)

            // Fetch live prices for these holdings immediately
            if (response.data.length > 0) {
                fetchLivePrices(response.data)
            }
        } catch (err) {
            console.error("Error fetching portfolio:", err)
            setError("Failed to load portfolio")
        } finally {
            setLoading(false)
        }
    }

    const fetchLivePrices = async (currentHoldings) => {
        try {
            const symbols = currentHoldings.map(h => h.symbol)
            const response = await axios.post('http://localhost:5000/api/stocks/batch', { symbols })
            setLivePrices(response.data)
            setLastUpdated(new Date())
        } catch (err) {
            console.error("Failed to fetch live prices:", err)
        }
    }

    const handleBuyStock = async (e) => {
        e.preventDefault()
        try {
            const symbolToSend = newStockSymbol.toUpperCase().endsWith('.NS') ? newStockSymbol.toUpperCase() : newStockSymbol.toUpperCase() + '.NS'
            await axios.post('http://localhost:5000/api/portfolio/buy', {
                email: user.email,
                symbol: symbolToSend,
                name: newStockName || newStockSymbol.toUpperCase(),
                quantity: Number(newStockQty),
                price: Number(newStockPrice) // This is User Entered Avg Price.
            })
            setShowAddModal(false)
            setNewStockSymbol("")
            setNewStockName("")
            setNewStockQty(1)
            setNewStockPrice("")
            fetchPortfolio(user.email) // Refresh
        } catch (err) {
            alert("Failed to buy stock: " + err.message)
        }
    }

    const handleSellStock = async (symbol, quantity, price) => {
        if (!window.confirm(`Are you sure you want to sell ${quantity} shares of ${symbol.replace('.NS', '')}?`)) return

        try {
            await axios.post('http://localhost:5000/api/portfolio/sell', {
                email: user.email,
                symbol,
                quantity: Number(quantity),
                price: Number(price)
            })
            fetchPortfolio(user.email) // Refresh
        } catch (err) {
            alert("Failed to sell stock: " + err.message)
        }
    }

    // Calculations
    const totalInvested = holdings.reduce((acc, curr) => acc + (curr.averagePrice * curr.quantity), 0)

    // Calculate Current Value using Live Prices if available, else fallback to Invested
    const currentValue = holdings.reduce((acc, curr) => {
        const livePriceData = livePrices[curr.symbol]
        const price = livePriceData ? livePriceData.price : curr.averagePrice
        return acc + (price * curr.quantity)
    }, 0)

    const totalPL = currentValue - totalInvested



    if (!user) return <div className="text-center text-white pt-20">Please log in to view portfolio.</div>

    return (
        <div className="min-h-screen bg-black text-white selection:bg-green-500 selection:text-black pt-24 pb-12 px-6">
            <div className="fixed top-0 left-0 w-full h-96 bg-green-500/5 rounded-full blur-[100px] pointer-events-none -translate-y-1/2"></div>

            <div className="max-w-6xl mx-auto relative z-10">

                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent mb-2">
                            My Portfolio
                        </h1>
                        <p className="text-gray-400 flex items-center gap-2">
                            Track your investments and performance.
                            {lastUpdated && (
                                <span className="text-xs text-gray-500 bg-white/5 px-2 py-1 rounded-full">
                                    Last updated: {lastUpdated.toLocaleTimeString()}
                                </span>
                            )}
                        </p>
                    </div>


                    <div className="flex gap-3">
                        <button
                            onClick={() => fetchPortfolio(user.email)}
                            className="bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2 transition"
                        >
                            <Activity size={18} /> Refresh
                        </button>
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="bg-green-500 hover:bg-green-400 text-black font-bold py-2 px-4 rounded-lg flex items-center gap-2 transition"
                        >
                            <Plus size={20} /> Add Stock
                        </button>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <div className="bg-zinc-900/50 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-blue-500/10 rounded-lg"><DollarSign className="w-5 h-5 text-blue-400" /></div>
                            <span className="text-gray-400 text-sm uppercase font-semibold">Total Invested</span>
                        </div>
                        <div className="text-3xl font-bold">₹{totalInvested.toLocaleString()}</div>
                    </div>
                    <div className="bg-zinc-900/50 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-green-500/10 rounded-lg"><PieIcon className="w-5 h-5 text-green-400" /></div>
                            <span className="text-gray-400 text-sm uppercase font-semibold">Current Value</span>
                        </div>
                        <div className="text-3xl font-bold">₹{currentValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div>
                    </div>
                    <div className="bg-zinc-900/50 border border-white/10 rounded-2xl p-6 backdrop-blur-xl">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-purple-500/10 rounded-lg"><Activity className="w-5 h-5 text-purple-400" /></div>
                            <span className="text-gray-400 text-sm uppercase font-semibold">Total P/L</span>
                        </div>
                        <div className={`text-3xl font-bold ${totalPL >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {totalPL >= 0 ? '+' : ''}₹{totalPL.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                            <span className="text-sm ml-2 font-normal text-gray-400">
                                ({totalInvested > 0 ? ((totalPL / totalInvested) * 100).toFixed(2) : 0}%)
                            </span>
                        </div>
                    </div>
                </div>

                {/* Holdings Table */}
                <div className="bg-zinc-900/50 border border-white/10 rounded-3xl overflow-hidden backdrop-blur-xl">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/5 text-gray-400 text-sm uppercase tracking-wider">
                                <th className="p-6 font-semibold">Symbol</th>
                                <th className="p-6 font-semibold">Qty</th>
                                <th className="p-6 font-semibold">Avg Price</th>
                                <th className="p-6 font-semibold">LTP</th>
                                <th className="p-6 font-semibold">Cur. Value</th>
                                <th className="p-6 font-semibold">P/L</th>
                                <th className="p-6 font-semibold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading && holdings.length === 0 ? (
                                <tr><td colSpan="7" className="p-8 text-center text-gray-500">Loading holdings...</td></tr>
                            ) : holdings.length === 0 ? (
                                <tr><td colSpan="7" className="p-8 text-center text-gray-500">No stocks in portfolio yet.</td></tr>
                            ) : (
                                holdings.map((stock) => {
                                    const liveData = livePrices[stock.symbol]
                                    const currentPrice = liveData ? liveData.price : stock.averagePrice
                                    const investmentValue = stock.quantity * stock.averagePrice
                                    const currentValue = stock.quantity * currentPrice
                                    const pl = currentValue - investmentValue
                                    const plPercent = (pl / investmentValue) * 100

                                    return (
                                        <tr key={stock._id} className="hover:bg-white/5 transition">
                                            <td className="p-6">
                                                <div className="font-bold text-white">{stock.symbol.replace('.NS', '')}</div>
                                                <div className="text-xs text-gray-500">{stock.name}</div>
                                            </td>
                                            <td className="p-6 text-gray-300">{stock.quantity}</td>
                                            <td className="p-6 text-gray-300">₹{stock.averagePrice.toFixed(2)}</td>
                                            <td className="p-6 font-medium text-white">
                                                ₹{currentPrice.toFixed(2)}
                                                {!liveData && <span className="text-xs text-yellow-500 ml-1" title="Live price unavailable, using average">*</span>}
                                            </td>
                                            <td className="p-6 text-gray-300">₹{currentValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>
                                            <td className={`p-6 font-medium ${pl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                                {pl >= 0 ? '+' : ''}₹{pl.toFixed(2)} ({plPercent.toFixed(2)}%)
                                            </td>
                                            <td className="p-6 text-right">
                                                <button
                                                    onClick={() => handleSellStock(stock.symbol, stock.quantity, stock.averagePrice)}
                                                    className="text-red-400 hover:text-red-300 p-2 hover:bg-red-500/10 rounded-lg transition"
                                                    title="Sell All"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </td>
                                        </tr>
                                    )
                                })
                            )}
                        </tbody>
                    </table>
                </div>

            </div>

            {/* Add Stock Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
                        <h2 className="text-2xl font-bold mb-6">Add Stock Manually</h2>
                        <form onSubmit={handleBuyStock} className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Symbol</label>
                                <input
                                    className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-green-500/50"
                                    placeholder="e.g. RELIANCE"
                                    value={newStockSymbol}
                                    onChange={e => setNewStockSymbol(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Company Name</label>
                                <input
                                    className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-green-500/50"
                                    placeholder="e.g. Reliance Industries"
                                    value={newStockName}
                                    onChange={e => setNewStockName(e.target.value)}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Quantity</label>
                                    <input
                                        type="number"
                                        className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-green-500/50"
                                        placeholder="1"
                                        min="1"
                                        value={newStockQty}
                                        onChange={e => setNewStockQty(e.target.value)}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-gray-400 mb-1">Avg Price</label>
                                    <input
                                        type="number"
                                        className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-green-500/50"
                                        placeholder="0.00"
                                        min="0"
                                        step="0.01"
                                        value={newStockPrice}
                                        onChange={e => setNewStockPrice(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-semibold transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-3 rounded-xl bg-green-500 hover:bg-green-400 text-black font-bold transition"
                                >
                                    Add Stock
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    )
}
