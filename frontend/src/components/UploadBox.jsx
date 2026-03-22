import React, { useCallback, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, X, ImageIcon, Search, CheckCircle2 } from 'lucide-react'
import { cn } from '../lib/utils'

const UploadBox = ({ onUpload, isAnalyzing }) => {
  const [dragActive, setDragActive] = useState(false)
  const [preview, setPreview] = useState(null)

  const handleDrag = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      processFile(file)
    }
  }, [])

  const handleChange = (e) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0])
    }
  }

  const processFile = (file) => {
    if (!file.type.startsWith('image/')) return
    
    const reader = new FileReader()
    reader.onload = () => {
      setPreview(reader.result)
    }
    reader.readAsDataURL(file)
    onUpload(file)
  }

  const clearFile = (e) => {
    e.stopPropagation()
    setPreview(null)
    onUpload(null)
  }

  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.2, duration: 0.5 }}
      className="w-full max-w-2xl mx-auto px-4"
    >
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={cn(
          "relative group glass rounded-[2.5rem] p-4 transition-all duration-500 overflow-hidden",
          dragActive && "ring-2 ring-blue-500/50 bg-blue-500/5 shadow-[0_0_50px_-12px_rgba(59,130,246,0.3)]"
        )}
      >
        <div className={cn(
          "relative w-full rounded-[2rem] border-2 border-dashed transition-all duration-500 flex flex-col items-center justify-center overflow-hidden",
          dragActive ? "border-blue-500/50 bg-blue-500/10" : "border-white/10 hover:border-white/20 bg-white/[0.02]",
          preview ? "aspect-video" : "py-16 px-8"
        )}>
          <AnimatePresence mode="wait">
            {!preview ? (
              <motion.label
                key="uploader"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center justify-center cursor-pointer space-y-6 w-full"
              >
                <input 
                  type="file" 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleChange}
                  disabled={isAnalyzing}
                />
                <div className="relative">
                  <div className="absolute -inset-4 bg-blue-500/20 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative p-6 bg-blue-600/10 rounded-3xl border border-blue-500/20 group-hover:bg-blue-600/20 group-hover:scale-110 transition-all duration-500">
                    <Upload className="w-10 h-10 text-blue-500" />
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-white tracking-tight">Drop your scan here</p>
                  <p className="text-gray-400 mt-2 font-medium">or click to browse local files</p>
                </div>
                <div className="flex gap-3 pt-4">
                  {['JPG', 'PNG', 'TIF'].map(ext => (
                    <span key={ext} className="px-4 py-1.5 glass-accent rounded-xl text-xs font-bold text-blue-400/80 border border-blue-500/10">
                      {ext}
                    </span>
                  ))}
                </div>
              </motion.label>
          ) : (
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl"
            >
              <img src={preview} alt="Preview" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button 
                  onClick={clearFile}
                  className="p-3 bg-red-500 rounded-full hover:bg-red-600 transition-colors shadow-lg"
                  disabled={isAnalyzing}
                >
                  <X className="w-6 h-6 text-white" />
                </button>
              </div>
              
              {isAnalyzing && (
                <div className="absolute inset-0 bg-brand-dark/60 flex flex-col items-center justify-center backdrop-blur-md">
                  <div className="relative">
                    <Search className="w-12 h-12 text-blue-500 animate-pulse" />
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      className="absolute inset-0 border-2 border-transparent border-t-blue-500 rounded-full scale-150"
                    />
                  </div>
                  <p className="mt-6 text-lg font-medium text-white tracking-widest uppercase">Analyzing Tissue...</p>
                </div>
              )}
            </motion.div>
          )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  )
}

export default UploadBox
