import React from 'react'
import { motion } from 'framer-motion'
import { Activity, ShieldCheck } from 'lucide-react'

const Header = () => {
  return (
    <motion.header 
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center sticky top-0 z-50 mt-4 h-20 glass rounded-full"
    >
      <div className="flex items-center gap-3">
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative p-2 bg-brand-dark rounded-lg border border-white/10">
            <Activity className="w-6 h-6 text-blue-500" />
          </div>
        </div>
        <h1 className="text-xl font-bold font-['Outfit'] tracking-tight">
          BCD <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">Analytica</span>
        </h1>
      </div>
      
      <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400/80">
        {/* Nav links removed as per request */}
      </div>
    </motion.header>
  )
}

export default Header
