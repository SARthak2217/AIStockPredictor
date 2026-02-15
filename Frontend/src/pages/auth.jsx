import { useState, useEffect } from "react"
import { useLocation, Link } from "react-router-dom"
import { User, Mail, Lock, ArrowRight, TrendingUp, Eye, EyeOff } from "lucide-react"

export default function Auth({ initialMode = "login" }) {
    const location = useLocation()
    const [isLogin, setIsLogin] = useState(initialMode === "login")

    // Sync state if URL changes directly (e.g. clicking navbar links while on the page)
    useEffect(() => {
        setIsLogin(location.pathname === "/login")
    }, [location.pathname])

    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")

    const [error, setError] = useState("")
    const [showPassword, setShowPassword] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")

        const endpoint = isLogin ? 'http://localhost:5000/api/auth/login' : 'http://localhost:5000/api/auth/register'
        const payload = isLogin ? { email, password } : { name, email, password }

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.message || 'Something went wrong')
            }

            // Success
            localStorage.setItem('userInfo', JSON.stringify(data))
            window.location.href = '/dashboard'

        } catch (err) {
            setError(err.message)
        }
    }

    return (
        <div className="min-h-screen bg-black text-white flex items-center justify-center relative overflow-hidden px-6">

            {/* Background Blobs */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className={`absolute top-[-10%] left-[-10%] w-96 h-96 rounded-full blur-[128px] transition-colors duration-700 ${isLogin ? 'bg-green-500/10' : 'bg-blue-500/10'}`}></div>
                <div className={`absolute bottom-[-10%] right-[-10%] w-96 h-96 rounded-full blur-[128px] transition-colors duration-700 ${isLogin ? 'bg-blue-500/10' : 'bg-green-500/10'}`}></div>
            </div>

            <div className="w-full max-w-md bg-zinc-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl relative z-10 animate-fade-in-up transition-all duration-500">

                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-green-500/10 mb-4 transform transition-transform hover:scale-110 duration-300">
                        <TrendingUp className="w-6 h-6 text-green-400" />
                    </div>
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent mb-2">
                        {isLogin ? "Welcome Back" : "Create Account"}
                    </h2>
                    <p className="text-gray-400 text-sm">
                        {isLogin
                            ? "Sign in to access your portfolio and predictions"
                            : "Join thousands of traders predicting the market"
                        }
                    </p>
                    {error && <p className="text-red-500 text-sm mt-2 bg-red-500/10 p-2 rounded-lg border border-red-500/20">{error}</p>}
                </div>

                {/* Toggle Switch */}
                <div className="flex p-1 bg-black/40 rounded-xl mb-8 border border-white/5 relative">
                    <div
                        className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-zinc-800 rounded-lg shadow-sm transition-all duration-300 ease-in-out ${isLogin ? 'left-1' : 'left-[calc(50%+4px)]'}`}
                    ></div>
                    <button
                        onClick={() => setIsLogin(true)}
                        className={`flex-1 relative z-10 py-2 text-sm font-medium transition-colors duration-300 ${isLogin ? 'text-white' : 'text-gray-400 hover:text-white'}`}
                    >
                        Login
                    </button>
                    <button
                        onClick={() => setIsLogin(false)}
                        className={`flex-1 relative z-10 py-2 text-sm font-medium transition-colors duration-300 ${!isLogin ? 'text-white' : 'text-gray-400 hover:text-white'}`}
                    >
                        Register
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Collapse/Expand Name Field */}
                    <div className={`space-y-2 overflow-hidden transition-all duration-500 ease-in-out ${isLogin ? 'max-h-0 opacity-0' : 'max-h-24 opacity-100'}`}>
                        <label className="text-sm font-medium text-gray-300 ml-1">Full Name</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <User className="h-5 w-5 text-gray-500" />
                            </div>
                            <input
                                className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-green-500/50 focus:border-transparent transition-all"
                                placeholder="John Doe"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required={!isLogin}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300 ml-1">Email Address</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Mail className="h-5 w-5 text-gray-500" />
                            </div>
                            <input
                                className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-green-500/50 focus:border-transparent transition-all"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300 ml-1">Password</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-gray-500" />
                            </div>
                            <input
                                className="w-full bg-black/50 border border-white/10 rounded-xl py-3 pl-10 pr-12 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-green-500/50 focus:border-transparent transition-all"
                                placeholder={isLogin ? "••••••••" : "Create a password"}
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-white transition-colors focus:outline-none"
                            >
                                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                        </div>
                    </div>

                    <button className="w-full bg-green-500 hover:bg-green-400 text-black font-bold py-3.5 rounded-xl transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2 shadow-lg shadow-green-500/20 mt-2">
                        {isLogin ? "Sign In" : "Create Account"}
                        <ArrowRight className="w-5 h-5" />
                    </button>

                </form>

                <div className="mt-8 text-center text-sm text-gray-400">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        className="text-green-400 hover:text-green-300 font-semibold transition-colors focus:outline-none"
                    >
                        {isLogin ? "Create account" : "Sign in"}
                    </button>
                </div>

            </div>

        </div>
    )
}
