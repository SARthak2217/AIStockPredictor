import { Link } from "react-router-dom"
import { TrendingUp, BarChart2, Newspaper, Shield, Cpu, Activity, ArrowRight, CheckCircle } from "lucide-react"

export default function Home() {
    return (
        <div className="min-h-screen bg-black text-white selection:bg-green-500 selection:text-black">

            {/* Hero Section */}
            <section className="relative px-6 py-24 md:py-32 max-w-7xl mx-auto flex flex-col items-center text-center">
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                    <div className="absolute top-[20%] left-[20%] w-96 h-96 bg-green-500/10 rounded-full blur-[128px]"></div>
                    <div className="absolute bottom-[20%] right-[20%] w-96 h-96 bg-blue-500/10 rounded-full blur-[128px]"></div>
                </div>

                <div className="z-10 animate-fade-in-up">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-900/20 border border-green-500/30 text-green-400 text-sm font-medium mb-6">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        Live Market Analysis
                    </div>

                    <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-gradient-to-br from-white via-gray-200 to-gray-500 bg-clip-text text-transparent">
                        AI Stock Predictor
                    </h1>

                    <p className="text-lg md:text-xl text-gray-400 max-w-2xl mb-10 leading-relaxed">
                        Make smarter market decisions with our advanced machine learning algorithms.
                        Get real-time predictions, sentiment analysis, and institutional-grade insights.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 mt-8 justify-center">
                        <Link
                            to={localStorage.getItem('userInfo') ? "/dashboard" : "/register"}
                            className="group flex items-center justify-center gap-2 bg-green-500 hover:bg-green-400 text-black px-8 py-4 rounded-xl font-bold transition-all transform hover:scale-105 shadow-lg shadow-green-500/20"
                        >
                            Start Predicting
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Stats/Credibility Banner */}
            <div className="border-y border-white/5 bg-white/[0.02]">
                <div className="max-w-7xl mx-auto px-6 py-8 flex flex-wrap justify-center md:justify-around gap-8 md:gap-16 text-gray-400">
                    <div className="flex items-center gap-2">
                        <Cpu className="w-5 h-5 text-blue-400" />
                        <span className="font-medium">Advanced ML Models</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Activity className="w-5 h-5 text-green-400" />
                        <span className="font-medium">Real-time Updates</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Shield className="w-5 h-5 text-purple-400" />
                        <span className="font-medium">Secure Infrastructure</span>
                    </div>
                </div>
            </div>

            {/* Features Section */}
            <section className="py-24 px-6 max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">Powerful Market Intelligence</h2>
                    <p className="text-gray-400">Everything you need to analyze and predict market movements.</p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <FeatureCard
                        icon={<TrendingUp className="w-6 h-6 text-green-400" />}
                        title="Price Forecasting"
                        description="AI-powered algorithms predict future stock trends with high accuracy intervals."
                    />
                    <FeatureCard
                        icon={<BarChart2 className="w-6 h-6 text-blue-400" />}
                        title="Real-time Tracking"
                        description="Live market data streaming with interactive charts and technical indicators."
                    />
                    <FeatureCard
                        icon={<Newspaper className="w-6 h-6 text-purple-400" />}
                        title="Sentiment Analysis"
                        description="NLP analysis of global financial news to gauge market sentiment instantly."
                    />
                    <FeatureCard
                        icon={<CheckCircle className="w-6 h-6 text-yellow-400" />}
                        title="Watchlist Manager"
                        description="Track your favorite assets and get personalized alerts on price movements."
                    />
                </div>
            </section>

            {/* How It Works */}
            <section className="py-24 px-6 bg-zinc-900/30">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-3xl md:text-4xl font-bold mb-16 text-center">How It Works</h2>

                    <div className="grid md:grid-cols-3 gap-12 relative">
                        <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-green-500/0 via-green-500/20 to-green-500/0"></div>

                        <Step
                            number="01"
                            title="Search Asset"
                            desc="Enter the stock symbol you want to analyze in our dashboard."
                        />
                        <Step
                            number="02"
                            title="AI Analysis"
                            desc="Our models process historical data and current market signals."
                        />
                        <Step
                            number="03"
                            title="Get Prediction"
                            desc="Receive actionable insights and confidence scores instantly."
                        />
                    </div>
                </div>
            </section>

            {/* Compliance / Footer */}
            <footer className="py-12 px-6 border-t border-white/10 bg-black">
                <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-8 items-center">
                    <div>
                        <h3 className="text-xl font-bold text-green-400 mb-2">AI Stock Predictor</h3>
                        <p className="text-gray-500 text-sm max-w-md">
                            Empowering investors with next-generation artificial intelligence tools for smarter financial decisions.
                        </p>
                    </div>
                    <div className="text-right">
                        <div className="inline-block text-left bg-zinc-900 p-4 rounded-lg border border-white/5 max-w-sm">
                            <p className="text-xs text-gray-500 leading-relaxed">
                                <strong className="text-gray-400">Disclaimer:</strong> This platform is for educational and research purposes only.
                                The predictions provided are based on probabilistic models and do not constitute financial advice.
                                Always do your own research before investing.
                            </p>
                        </div>
                    </div>
                </div>
                <div className="mt-12 text-center text-gray-600 text-sm">
                    &copy; {new Date().getFullYear()} AI Stock Predictor. All rights reserved.
                </div>
            </footer>
        </div>
    )
}

function FeatureCard({ icon, title, description }) {
    return (
        <div className="p-6 rounded-2xl bg-zinc-900/50 border border-white/5 hover:border-green-500/30 hover:bg-zinc-900 transition-all group">
            <div className="w-12 h-12 rounded-lg bg-black flex items-center justify-center border border-white/10 mb-4 group-hover:scale-110 transition-transform">
                {icon}
            </div>
            <h3 className="text-xl font-bold mb-2 text-gray-100">{title}</h3>
            <p className="text-gray-400 leading-relaxed text-sm">{description}</p>
        </div>
    )
}

function Step({ number, title, desc }) {
    return (
        <div className="text-center relative z-10">
            <div className="w-24 h-24 mx-auto bg-black rounded-full border-4 border-zinc-800 flex items-center justify-center text-3xl font-bold text-green-500 mb-6 shadow-2xl shadow-green-900/20">
                {number}
            </div>
            <h3 className="text-xl font-bold mb-2">{title}</h3>
            <p className="text-gray-400 px-4">{desc}</p>
        </div>
    )
}
