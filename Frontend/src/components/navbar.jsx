import { Link, useNavigate, useLocation } from "react-router-dom"
import { TrendingUp } from "lucide-react"
import { useState } from "react"

export default function Navbar() {
    const navigate = useNavigate()
    const location = useLocation()
    const [showProfileMenu, setShowProfileMenu] = useState(false)

    const handleLogout = () => {
        localStorage.removeItem('userInfo')
        navigate('/login')
    }

    const isActive = (path) => {
        return location.pathname === path ? "text-white" : "text-gray-400 hover:text-white"
    }

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-black/50 backdrop-blur-md border-b border-white/5">
            <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center relative">

                <Link to="/" className="flex items-center gap-2 group">
                    <div className="bg-green-500/10 p-2 rounded-lg group-hover:bg-green-500/20 transition">
                        <TrendingUp className="w-6 h-6 text-green-400" />
                    </div>
                    <span className="text-xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                        StockAI
                    </span>
                </Link>

                <div className="hidden md:flex gap-8 text-sm font-medium absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                    <Link to="/" className={`transition ${isActive('/')}`}>Home</Link>
                    <Link to="/news" className={`transition ${isActive('/news')}`}>News</Link>
                    <Link to="/watchlist" className={`transition ${isActive('/watchlist')}`}>Watchlist</Link>
                    <Link to="/calculator" className={`transition ${isActive('/calculator')}`}>Calculator</Link>
                    <Link to="/compare" className={`transition ${isActive('/compare')}`}>Compare</Link>
                    <Link to="/dashboard" className={`transition ${isActive('/dashboard')}`}>Dashboard</Link>
                </div>

                <div className="flex items-center gap-4">
                    {localStorage.getItem('userInfo') ? (
                        <div className="relative">
                            <button
                                onClick={() => setShowProfileMenu(!showProfileMenu)}
                                className="flex items-center gap-2 text-sm font-medium bg-zinc-900 border border-white/10 text-white px-4 py-2 rounded-lg hover:bg-zinc-800 transition"
                            >
                                <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-green-500 to-blue-500 flex items-center justify-center text-[10px] font-bold text-white">
                                    {JSON.parse(localStorage.getItem('userInfo')).name.charAt(0)}
                                </div>
                                {JSON.parse(localStorage.getItem('userInfo')).name}
                            </button>

                            {showProfileMenu && (
                                <div className="absolute right-0 mt-2 w-48 bg-zinc-900 border border-white/10 rounded-xl shadow-xl overflow-hidden py-1 z-50">
                                    <div className="px-4 py-2 border-b border-white/5">
                                        <p className="text-xs text-gray-500 uppercase">Account</p>
                                        <p className="text-sm font-bold text-white truncate">{JSON.parse(localStorage.getItem('userInfo')).email}</p>
                                    </div>
                                    <button
                                        onClick={() => navigate('/portfolio')}
                                        className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white transition"
                                    >
                                        My Portfolio
                                    </button>
                                    <button
                                        onClick={() => navigate('/profile')}
                                        className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white transition"
                                    >
                                        Profile Management
                                    </button>
                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition border-t border-white/5"
                                    >
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link
                            to="/login"
                            className="text-sm font-medium bg-white text-black px-4 py-2 rounded-lg hover:bg-gray-200 transition"
                        >
                            Login
                        </Link>
                    )}
                </div>

            </div>
        </nav>
    )
}
