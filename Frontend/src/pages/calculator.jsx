import { useState, useEffect } from "react"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, AreaChart, Area, XAxis, YAxis, CartesianGrid } from "recharts"
import { Calculator, TrendingUp, DollarSign, Calendar, Percent } from "lucide-react"

export default function InvestmentCalculator() {
    const [mode, setMode] = useState('sip') // 'sip' or 'lumpsum'

    // Inputs
    const [investment, setInvestment] = useState(5000)
    const [years, setYears] = useState(10)
    const [rate, setRate] = useState(12)

    // Results
    const [result, setResult] = useState({
        invested: 0,
        returns: 0,
        total: 0,
        yearlyData: []
    })

    useEffect(() => {
        calculateReturns()
    }, [mode, investment, years, rate])

    const calculateReturns = () => {
        let investedAmount = 0
        let totalValue = 0
        let yearlyData = []

        if (mode === 'sip') {
            // SIP Calculation: P * ({[1 + i]^n - 1} / i) * (1 + i)
            const monthlyRate = rate / 12 / 100
            const months = years * 12

            investedAmount = investment * months
            totalValue = investment * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate)

            // Generate Yearly Data for Chart
            let currentVal = 0
            let currentInvested = 0
            for (let i = 0; i <= years; i++) {
                if (i === 0) {
                    yearlyData.push({ year: 0, invested: 0, value: 0 })
                    continue
                }
                const m = i * 12
                const val = investment * ((Math.pow(1 + monthlyRate, m) - 1) / monthlyRate) * (1 + monthlyRate)
                yearlyData.push({
                    year: i,
                    invested: investment * m,
                    value: Math.round(val)
                })
            }

        } else {
            // Lumpsum Calculation: P * (1 + r)^n
            investedAmount = investment
            totalValue = investment * Math.pow(1 + rate / 100, years)

            // Generate Yearly Data for Chart
            for (let i = 0; i <= years; i++) {
                yearlyData.push({
                    year: i,
                    invested: investment,
                    value: Math.round(investment * Math.pow(1 + rate / 100, i))
                })
            }
        }

        setResult({
            invested: Math.round(investedAmount),
            returns: Math.round(totalValue - investedAmount),
            total: Math.round(totalValue),
            yearlyData: yearlyData
        })
    }

    const formatCurrency = (val) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(val)
    }

    const COLORS = ['#3f3f46', '#22c55e'] // Zinc-700 (Invested), Green-500 (Returns)

    const pieData = [
        { name: 'Invested Amount', value: result.invested },
        { name: 'Est. Returns', value: result.returns }
    ]

    return (
        <div className="min-h-screen bg-black text-white selection:bg-green-500 selection:text-black pt-24 pb-12 px-6">

            <div className="fixed top-0 left-0 w-full h-96 bg-green-500/5 rounded-full blur-[100px] pointer-events-none -translate-y-1/2"></div>

            <div className="max-w-6xl mx-auto relative z-10">

                <div className="mb-10 text-center">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent mb-2 flex items-center justify-center gap-3">
                        <Calculator className="w-8 h-8 text-green-500" />
                        Investment Calculator
                    </h1>
                    <p className="text-gray-400">Plan your financial future with SIP & Lumpsum projections.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* Controls Section */}
                    <div className="lg:col-span-5 space-y-6">
                        {/* Mode Switcher */}
                        <div className="bg-zinc-900/50 border border-white/10 p-1 rounded-xl flex backdrop-blur-xl">
                            <button
                                onClick={() => { setMode('sip'); setInvestment(5000); }}
                                className={`flex-1 py-3 rounded-lg text-sm font-bold transition ${mode === 'sip' ? 'bg-green-500 text-black shadow-lg shadow-green-500/20' : 'text-gray-400 hover:text-white'}`}
                            >
                                SIP
                            </button>
                            <button
                                onClick={() => { setMode('lumpsum'); setInvestment(100000); }}
                                className={`flex-1 py-3 rounded-lg text-sm font-bold transition ${mode === 'lumpsum' ? 'bg-green-500 text-black shadow-lg shadow-green-500/20' : 'text-gray-400 hover:text-white'}`}
                            >
                                Lumpsum
                            </button>
                        </div>

                        <div className="bg-zinc-900/50 border border-white/10 rounded-3xl p-8 backdrop-blur-xl space-y-8">

                            {/* Investment Amount */}
                            <div>
                                <div className="flex justify-between mb-4">
                                    <label className="flex items-center gap-2 text-gray-300 font-medium">
                                        <DollarSign className="w-4 h-4 text-green-500" />
                                        {mode === 'sip' ? 'Monthly Investment' : 'Total Investment'}
                                    </label>
                                    <span className="bg-green-500/10 text-green-400 px-3 py-1 rounded-lg font-bold text-sm">
                                        {formatCurrency(investment)}
                                    </span>
                                </div>
                                <input
                                    type="range"
                                    min={mode === 'sip' ? 500 : 5000}
                                    max={mode === 'sip' ? 100000 : 10000000}
                                    step={mode === 'sip' ? 500 : 5000}
                                    value={investment}
                                    onChange={(e) => setInvestment(Number(e.target.value))}
                                    className="w-full h-2 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                                />
                                <div className="flex justify-between mt-2 text-xs text-gray-500">
                                    <span>{formatCurrency(mode === 'sip' ? 500 : 5000)}</span>
                                    <span>{formatCurrency(mode === 'sip' ? 100000 : 10000000)}</span>
                                </div>
                            </div>

                            {/* Expected Return Rate */}
                            <div>
                                <div className="flex justify-between mb-4">
                                    <label className="flex items-center gap-2 text-gray-300 font-medium">
                                        <Percent className="w-4 h-4 text-green-500" />
                                        Expected Return (p.a)
                                    </label>
                                    <span className="bg-green-500/10 text-green-400 px-3 py-1 rounded-lg font-bold text-sm">
                                        {rate}%
                                    </span>
                                </div>
                                <input
                                    type="range"
                                    min={1}
                                    max={30}
                                    step={0.5}
                                    value={rate}
                                    onChange={(e) => setRate(Number(e.target.value))}
                                    className="w-full h-2 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                                />
                                <div className="flex justify-between mt-2 text-xs text-gray-500">
                                    <span>1%</span>
                                    <span>30%</span>
                                </div>
                            </div>

                            {/* Time Period */}
                            <div>
                                <div className="flex justify-between mb-4">
                                    <label className="flex items-center gap-2 text-gray-300 font-medium">
                                        <Calendar className="w-4 h-4 text-green-500" />
                                        Time Period
                                    </label>
                                    <span className="bg-green-500/10 text-green-400 px-3 py-1 rounded-lg font-bold text-sm">
                                        {years} Years
                                    </span>
                                </div>
                                <input
                                    type="range"
                                    min={1}
                                    max={50}
                                    step={1}
                                    value={years}
                                    onChange={(e) => setYears(Number(e.target.value))}
                                    className="w-full h-2 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                                />
                                <div className="flex justify-between mt-2 text-xs text-gray-500">
                                    <span>1 Year</span>
                                    <span>50 Years</span>
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* Results Section */}
                    <div className="lg:col-span-7 space-y-6">

                        {/* Summary Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-zinc-900/50 border border-white/10 rounded-2xl p-4 backdrop-blur-xl">
                                <p className="text-gray-500 text-xs uppercase mb-1">Invested Amount</p>
                                <p className="text-xl font-bold text-gray-300">{formatCurrency(result.invested)}</p>
                            </div>
                            <div className="bg-zinc-900/50 border border-white/10 rounded-2xl p-4 backdrop-blur-xl">
                                <p className="text-gray-500 text-xs uppercase mb-1">Est. Returns</p>
                                <p className="text-xl font-bold text-green-400">+{formatCurrency(result.returns)}</p>
                            </div>
                            <div className="bg-zinc-900/50 border border-white/10 rounded-2xl p-4 backdrop-blur-xl bg-green-900/10 border-green-500/20">
                                <p className="text-gray-500 text-xs uppercase mb-1">Total Value</p>
                                <p className="text-2xl font-bold text-white">{formatCurrency(result.total)}</p>
                            </div>
                        </div>

                        {/* Charts Area */}
                        <div className="bg-zinc-900/50 border border-white/10 rounded-3xl p-6 backdrop-blur-xl h-[400px] flex flex-col">
                            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-gray-400" />
                                Growth Projection
                            </h3>

                            <div className="flex-1 w-full flex items-center gap-4">
                                {/* Pie Chart */}
                                <div className="w-1/3 h-[300px] hidden md:block">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={pieData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={80}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {pieData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                contentStyle={{ backgroundColor: '#000', border: '1px solid #333', borderRadius: '8px' }}
                                                formatter={(value) => formatCurrency(value)}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>

                                {/* Area Chart */}
                                <div className="flex-1 h-[300px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={result.yearlyData}>
                                            <defs>
                                                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                                                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                                            <XAxis
                                                dataKey="year"
                                                stroke="#6b7280"
                                                fontSize={10}
                                                tickLine={false}
                                                axisLine={false}
                                                tickFormatter={(val) => `${val}Y`}
                                            />
                                            <YAxis
                                                stroke="#6b7280"
                                                fontSize={10}
                                                tickLine={false}
                                                axisLine={false}
                                                tickFormatter={(val) => {
                                                    if (val >= 10000000) return `${(val / 10000000).toFixed(1)}Cr`
                                                    if (val >= 100000) return `${(val / 100000).toFixed(1)}L`
                                                    return val
                                                }}
                                            />
                                            <Tooltip
                                                contentStyle={{ backgroundColor: '#000', border: '1px solid #333', borderRadius: '8px' }}
                                                formatter={(value) => [formatCurrency(value), "Value"]}
                                                labelFormatter={(label) => `Year ${label}`}
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="value"
                                                stroke="#22c55e"
                                                strokeWidth={2}
                                                fillOpacity={1}
                                                fill="url(#colorValue)"
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="invested"
                                                stroke="#52525b"
                                                strokeWidth={2}
                                                fillOpacity={0}
                                                fill="transparent"
                                                strokeDasharray="5 5"
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>

                    </div>

                </div>
            </div>
        </div>
    )
}
