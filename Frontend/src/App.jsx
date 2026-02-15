import { BrowserRouter, Routes, Route } from "react-router-dom"
import Navbar from "./components/navbar"

import Home from "./pages/home"
import Dashboard from "./pages/dashboard"
import Auth from "./pages/auth"
import NewsPage from "./pages/news"
import Profile from "./pages/profile"
import InvestmentCalculator from "./pages/calculator"
import ProtectedRoute from "./components/protectedRoute"
import Portfolio from "./pages/portfolio"
import Compare from "./pages/compare"
import Watchlist from "./pages/watchlist"

function App() {
  return (
    <BrowserRouter>

      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/login" element={<Auth initialMode="login" />} />
        <Route path="/register" element={<Auth initialMode="register" />} />
        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />
        <Route path="/portfolio" element={
          <ProtectedRoute>
            <Portfolio />
          </ProtectedRoute>
        } />
        <Route path="/calculator" element={<InvestmentCalculator />} />

        <Route path="/compare" element={
          <ProtectedRoute>
            <Compare />
          </ProtectedRoute>
        } />
        <Route path="/watchlist" element={
          <ProtectedRoute>
            <Watchlist />
          </ProtectedRoute>
        } />
      </Routes>

    </BrowserRouter>
  )
}

export default App
