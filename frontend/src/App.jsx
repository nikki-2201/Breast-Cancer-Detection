import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import Header from './components/Header'
import UploadBox from './components/UploadBox'
import ResultsView from './components/ResultsView'
import HistorySection from './components/HistorySection'
import { BrainCircuit, Layers, Cpu, Database, ShieldCheck, History } from 'lucide-react'
import { useEffect } from 'react'

// You can change this to your backend URL
const API_BASE_URL = "http://localhost:8000"

function App() {
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [history, setHistory] = useState([])

  // Load history from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('bcd_history')
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory))
      } catch (e) {
        console.error("Failed to parse history:", e)
      }
    }
  }, [])

  // Save history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('bcd_history', JSON.stringify(history))
  }, [history])

  const handleUpload = async (file) => {
    if (!file) {
      setResult(null)
      setError(null)
      return
    }

    setIsAnalyzing(true)
    setError(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await axios.post(`${API_BASE_URL}/predict`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      
      const newResult = {
        ...response.data,
        id: Date.now(),
        timestamp: new Date().toISOString()
      }

      // Artificial delay to make analysis feel thorough
      setTimeout(() => {
        setResult(newResult)
        setHistory(prev => [newResult, ...prev.slice(0, 9)]) // Keep last 10
        setIsAnalyzing(false)
      }, 1500)
    } catch (err) {
      console.error("API Error:", err)
      setError("Failed to connect to analysis engine. Ensure the backend is running.")
      setIsAnalyzing(false)
    }
  }

  const handleSelectHistory = (item) => {
    setResult(item)
    window.scrollTo({ top: 400, behavior: 'smooth' })
  }

  const handleDeleteHistory = (id) => {
    setHistory(prev => prev.filter(item => item.id !== id))
  }

  const handleClearHistory = () => {
    if (window.confirm("Are you sure you want to clear all analysis history?")) {
      setHistory([])
    }
  }

  return (
    <div className="relative min-h-screen w-full flex flex-col pb-20 overflow-x-hidden">
      <div className="hero-bg" />
      <div className="noise-bg" />
      <div className="mesh-gradient">
        <div className="mesh-blob mesh-1" />
        <div className="mesh-blob mesh-2" />
        <div className="mesh-blob mesh-3" />
      </div>

      {/* Floating Decorative Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full blur-3xl opacity-20"
            style={{
              width: Math.random() * 300 + 100,
              height: Math.random() * 300 + 100,
              background: `radial-gradient(circle, ${['#3b82f6', '#8b5cf6', '#10b981', '#f43f5e'][i % 4]} 0%, transparent 70%)`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              x: [0, Math.random() * 100 - 50, Math.random() * -100 + 50, 0],
              y: [0, Math.random() * 100 - 50, Math.random() * -100 + 50, 0],
              scale: [1, 1.2, 0.8, 1],
              opacity: [0.1, 0.3, 0.1],
            }}
            transition={{
              duration: Math.random() * 20 + 15,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <Header />

      <main className="flex-1 w-full max-w-7xl mx-auto px-6 pt-8 md:pt-16">
        <div className="text-center mb-12 md:mb-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-wrap items-center justify-center gap-4 mb-8"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-[0.2em]">
              <BrainCircuit className="w-3.5 h-3.5" />
              <span>Hybrid CNN-ViT v2.4</span>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border-purple-500/20 text-purple-400 text-[10px] font-black uppercase tracking-[0.2em]">
              <Database className="w-3.5 h-3.5" />
              <span>BreakHis Dataset (Kaggle)</span>
            </div>
          </motion.div>
          
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-8xl font-bold font-['Outfit'] tracking-tighter mb-8 text-balance leading-[0.9]"
          >
            Deep Tissue <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-500">
              Intelligence Analysis
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-gray-400/80 max-w-2xl mx-auto text-lg md:text-xl leading-relaxed text-balance"
          >
            Leveraging a dual-architecture vision system for high-precision breast cancer detection from histopathology images.
          </motion.p>
        </div>

        <UploadBox onUpload={handleUpload} isAnalyzing={isAnalyzing} />

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-8 p-4 glass rounded-2xl border-red-500/20 text-red-400 flex items-center justify-center gap-3 max-w-lg mx-auto"
            >
              <Database className="w-5 h-5" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {result && !isAnalyzing && (
            <motion.div
              key={result.id || 'current'}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <ResultsView result={result} />
            </motion.div>
          )}
        </AnimatePresence>

        <HistorySection 
          history={history} 
          onSelect={handleSelectHistory} 
          onDelete={handleDeleteHistory}
          onClear={handleClearHistory}
        />

        {/* System Details Footer Section */}
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-32 pt-20 border-t border-white/5 grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          <div className="space-y-4 p-6 glass-card rounded-3xl">
            <div className="p-3 w-fit glass rounded-2xl text-blue-400">
              <Layers className="w-6 h-6" />
            </div>
            <h4 className="text-xl font-bold font-['Outfit']">Hierarchical Vision</h4>
            <p className="text-gray-400 text-sm leading-relaxed">
              ResNet-50 backbone extracts fine-grained local features while Vision Transformers capture global context.
            </p>
          </div>
          
          <div className="space-y-4 p-6 glass-card rounded-3xl">
            <div className="p-3 w-fit glass rounded-2xl text-purple-400">
              <Cpu className="w-6 h-6" />
            </div>
            <h4 className="text-xl font-bold font-['Outfit']">FastAPI Backend</h4>
            <p className="text-gray-400 text-sm leading-relaxed">
              Asynchronous inference pipeline optimized for low-latency analysis, serving state-of-the-art weights.
            </p>
          </div>

          <div className="space-y-4 p-6 glass-card rounded-3xl">
            <div className="p-3 w-fit glass rounded-2xl text-emerald-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="text-xl font-bold font-['Outfit']">Contrastive Learning</h4>
            <p className="text-gray-400 text-sm leading-relaxed">
              Trained with Supervised Contrastive Loss to better distinguish complex morphology in samples.
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  )
}

export default App
