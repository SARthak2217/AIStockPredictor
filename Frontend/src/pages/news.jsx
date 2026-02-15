import { useState, useEffect } from "react"
import { ExternalLink, Clock, Newspaper, Search } from "lucide-react"

export default function NewsPage() {
    const [news, setNews] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [activeTab, setActiveTab] = useState('market') // 'market' or 'portfolio'
    const [user, setUser] = useState(null)

    useEffect(() => {
        const userInfo = localStorage.getItem('userInfo')
        if (userInfo) {
            setUser(JSON.parse(userInfo))
        }
        fetchNews('market') // Load default
    }, [])

    const fetchNews = async (type = 'market') => {
        setLoading(true)
        setError(null)
        try {
            let url = 'http://localhost:5000/api/news'
            let options = {}

            if (type === 'portfolio') {
                if (!user) {
                    setLoading(false)
                    return // Should show login prompt
                }

                // 1. Fetch User Holdings first
                const portfolioRes = await fetch(`http://localhost:5000/api/portfolio/${user.email}`)
                const portfolio = await portfolioRes.json()

                if (portfolio.length === 0) {
                    setNews([])
                    setLoading(false)
                    return
                }

                const symbols = portfolio.map(p => p.symbol)

                url = 'http://localhost:5000/api/news/personalized'
                options = {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ symbols })
                }
            }

            const res = await fetch(url, options)
            if (!res.ok) throw new Error('Failed to fetch news')
            const data = await res.json()
            setNews(data)
        } catch (err) {
            console.error(err)
            setError(type === 'portfolio' ? "Failed to load customized news." : "Could not load latest market news.")
        } finally {
            setLoading(false)
        }
    }

    const handleTabChange = (tab) => {
        if (tab === activeTab) return
        setActiveTab(tab)
        fetchNews(tab)
    }

    return (
        <div className="min-h-screen bg-black text-white selection:bg-green-500 selection:text-black pt-24 px-6">

            {/* Header */}
            <div className="max-w-7xl mx-auto mb-8 text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/20 border border-blue-500/30 text-blue-400 text-sm font-medium mb-4">
                    <Newspaper className="w-4 h-4" />
                    Market Intelligence
                </div>
                <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white to-gray-500 bg-clip-text text-transparent mb-4">
                    Financial News & Insights
                </h1>

                {/* Tabs */}
                <div className="flex justify-center gap-4 mt-8">
                    <button
                        onClick={() => handleTabChange('market')}
                        className={`px-6 py-2 rounded-full font-bold transition-all ${activeTab === 'market'
                            ? 'bg-white text-black scale-105'
                            : 'bg-zinc-900 text-gray-400 hover:bg-zinc-800'
                            }`}
                    >
                        Global Market
                    </button>
                    {user && (
                        <button
                            onClick={() => handleTabChange('portfolio')}
                            className={`px-6 py-2 rounded-full font-bold transition-all flex items-center gap-2 ${activeTab === 'portfolio'
                                ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white scale-105 shadow-lg shadow-blue-500/25'
                                : 'bg-zinc-900 text-gray-400 hover:bg-zinc-800'
                                }`}
                        >
                            My Portfolio
                        </button>
                    )}
                </div>
            </div>

            {/* News Grid */}
            <div className="max-w-7xl mx-auto pb-20">

                {loading ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="h-96 rounded-2xl bg-zinc-900/50 border border-white/5 animate-pulse"></div>
                        ))}
                    </div>
                ) : error ? (
                    <div className="text-center py-20 bg-zinc-900/30 rounded-2xl border border-red-500/10">
                        <p className="text-red-400 mb-4">{error}</p>
                        <button
                            onClick={() => fetchNews(activeTab)}
                            className="bg-white text-black px-6 py-2 rounded-lg font-bold hover:bg-gray-200 transition"
                        >
                            Retry
                        </button>
                    </div>
                ) : news.length === 0 && activeTab === 'portfolio' ? (
                    <div className="text-center py-20 bg-zinc-900/30 rounded-2xl border border-white/5">
                        <p className="text-gray-400 mb-4">No specific news found for your portfolio holdings yet.</p>
                        <p className="text-sm text-gray-600">Try adding major stocks to your portfolio to see updates here.</p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {news.map((item, index) => (
                            <NewsCard key={`${item.url}-${index}`} item={item} />
                        ))}
                    </div>
                )}

            </div>

        </div>
    )
}

function NewsCard({ item }) {
    const date = new Date(item.datetime * 1000).toLocaleDateString("en-IN", {
        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
    })

    return (
        <div className="group flex flex-col bg-zinc-900/30 border border-white/5 hover:border-blue-500/30 rounded-2xl overflow-hidden transition-all hover:bg-zinc-900/80 hover:-translate-y-1 duration-300">
            <div className="h-48 overflow-hidden relative">
                {item.image ? (
                    <img
                        src={item.image}
                        alt={item.headline}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                ) : (
                    <div className="w-full h-full bg-zinc-800 flex items-center justify-center text-zinc-600">
                        <Newspaper className="w-12 h-12" />
                    </div>
                )}
                <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold border border-white/10 uppercase tracking-wider">
                    {item.source}
                </div>
            </div>

            <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                    <Clock className="w-3 h-3" />
                    {date}
                </div>

                <h3 className="text-xl font-bold mb-3 leading-tight group-hover:text-blue-400 transition-colors line-clamp-2">
                    {item.headline}
                </h3>

                <p className="text-gray-400 text-sm mb-6 line-clamp-3 leading-relaxed flex-1">
                    {item.summary}
                </p>

                <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-blue-400 transition-colors mt-auto"
                >
                    Read Full Story <ExternalLink className="w-4 h-4" />
                </a>
            </div>
        </div>
    )
}
