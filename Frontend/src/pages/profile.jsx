import { useState, useEffect } from "react"
import { User, Mail, Calendar, Shield, Bell, LogOut, ChevronRight, Settings, Trash2 } from "lucide-react"

export default function Profile() {
    const [user, setUser] = useState(null)

    useEffect(() => {
        const storedUser = localStorage.getItem('userInfo')
        if (storedUser) {
            setUser(JSON.parse(storedUser))
        }
    }, [])

    if (!user) {
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                <div className="animate-spin w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full"></div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-black text-white selection:bg-green-500 selection:text-black pt-24 pb-12 px-6">

            {/* Background Gradients */}
            <div className="fixed top-0 left-0 w-full h-96 bg-green-500/5 rounded-full blur-[100px] pointer-events-none -translate-y-1/2"></div>

            <div className="max-w-4xl mx-auto relative z-10">

                {/* Header */}
                <div className="mb-10">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent mb-2">
                        Profile Management
                    </h1>
                    <p className="text-gray-400">Manage your account settings and preferences.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                    {/* Left Column: ID Card */}
                    <div className="bg-zinc-900/50 border border-white/10 rounded-3xl p-6 backdrop-blur-xl h-fit">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-green-500 to-blue-500 flex items-center justify-center text-3xl font-bold text-white mb-4 shadow-lg shadow-green-500/20">
                                {user.name.charAt(0)}
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-1">{user.name}</h2>
                            <p className="text-gray-400 text-sm mb-6">{user.email}</p>

                            <div className="w-full flex justify-between items-center py-3 border-t border-white/5">
                                <span className="text-sm text-gray-500">Account Type</span>
                                <span className="text-sm font-bold text-green-400 bg-green-900/20 px-2 py-0.5 rounded border border-green-500/20">Pro</span>
                            </div>
                            <div className="w-full flex justify-between items-center py-3 border-t border-white/5">
                                <span className="text-sm text-gray-500">Member Since</span>
                                <span className="text-sm font-medium text-white">Feb 2025</span>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Settings */}
                    <div className="md:col-span-2 space-y-6">

                        {/* Personal Info Section */}
                        <div className="bg-zinc-900/50 border border-white/10 rounded-3xl p-8 backdrop-blur-xl">
                            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <User className="w-5 h-5 text-green-500" />
                                Personal Information
                            </h3>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs uppercase text-gray-500 tracking-wider mb-1.5 font-semibold">Full Name</label>
                                    <div className="flex items-center gap-3 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-gray-300">
                                        <User className="w-4 h-4 text-gray-500" />
                                        {user.name}
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs uppercase text-gray-500 tracking-wider mb-1.5 font-semibold">Email Address</label>
                                    <div className="flex items-center gap-3 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-gray-300">
                                        <Mail className="w-4 h-4 text-gray-500" />
                                        {user.email}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Preferences Section */}
                        <div className="bg-zinc-900/50 border border-white/10 rounded-3xl p-8 backdrop-blur-xl">
                            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                                <Settings className="w-5 h-5 text-blue-500" />
                                Preferences
                            </h3>

                            <div className="space-y-1">
                                <PreferenceToggle
                                    icon={<Bell className="w-4 h-4" />}
                                    title="Email Notifications"
                                    desc="Receive daily stock summaries and alerts."
                                />
                                <PreferenceToggle
                                    icon={<Shield className="w-4 h-4" />}
                                    title="Two-Factor Authentication"
                                    desc="Enable extra security for your account."
                                />
                            </div>
                        </div>

                        {/* Danger Zone */}
                        <div className="bg-red-500/5 border border-red-500/10 rounded-3xl p-8 backdrop-blur-xl">
                            <h3 className="text-xl font-bold mb-2 text-red-500 flex items-center gap-2">
                                <Trash2 className="w-5 h-5" />
                                Danger Zone
                            </h3>
                            <p className="text-sm text-gray-400 mb-6">Once you delete your account, there is no going back. Please be certain.</p>
                            <button className="bg-red-500/10 hover:bg-red-500/20 text-red-500 font-bold py-3 px-6 rounded-xl border border-red-500/20 transition flex items-center gap-2">
                                Delete Account
                            </button>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    )
}

function PreferenceToggle({ icon, title, desc }) {
    const [enabled, setEnabled] = useState(true)

    return (
        <div className="flex items-center justify-between py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-4 -mx-4 rounded-xl transition cursor-pointer" onClick={() => setEnabled(!enabled)}>
            <div className="flex items-center gap-4">
                <div className="p-2 bg-white/5 rounded-lg text-gray-400">
                    {icon}
                </div>
                <div>
                    <h4 className="font-medium text-white">{title}</h4>
                    <p className="text-xs text-gray-500">{desc}</p>
                </div>
            </div>
            <div className={`w-11 h-6 rounded-full relative transition-colors ${enabled ? 'bg-green-500' : 'bg-white/10'}`}>
                <div className={`absolute top-1 bottom-1 w-4 h-4 bg-white rounded-full transition-transform ${enabled ? 'left-6' : 'left-1'}`}></div>
            </div>
        </div>
    )
}
