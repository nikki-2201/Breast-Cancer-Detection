import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { History, Trash2, ChevronRight, Clock, AlertCircle, ShieldCheck } from 'lucide-react'
import { cn } from '../lib/utils'

const HistorySection = ({ history, onSelect, onClear, onDelete }) => {
  if (!history || history.length === 0) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-20 w-full max-w-4xl mx-auto px-4"
    >
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/10 rounded-xl text-blue-400">
            <History className="w-5 h-5" />
          </div>
          <h3 className="text-2xl font-bold font-['Outfit'] tracking-tight">Recent Analysis</h3>
        </div>
        <button
          onClick={onClear}
          className="text-xs font-bold uppercase tracking-widest text-gray-500 hover:text-red-400 transition-colors flex items-center gap-2"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear All
        </button>
      </div>

      <div className="grid gap-4">
        <AnimatePresence mode="popLayout">
          {history.map((item, index) => {
            const isMalignant = item.prediction.toLowerCase() === 'malignant'
            return (
              <motion.div
                key={item.id || index}
                layout
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95, x: -20 }}
                className="group relative"
              >
                <div 
                  onClick={() => onSelect(item)}
                  className="glass-card p-5 rounded-[2rem] border-white/5 hover:border-white/10 hover:bg-white/[0.04] transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-center gap-5">
                    <div className={cn(
                      "p-3 rounded-2xl shadow-inner",
                      isMalignant ? "bg-rose-500/10 text-rose-500" : "bg-emerald-500/10 text-emerald-500"
                    )}>
                      {isMalignant ? <AlertCircle className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={cn(
                          "text-sm font-black uppercase tracking-wider",
                          isMalignant ? "text-rose-500" : "text-emerald-500"
                        )}>
                          {item.prediction}
                        </span>
                        <span className="w-1 h-1 bg-white/20 rounded-full" />
                        <span className="text-white/80 font-bold text-sm tracking-tighter">
                          {(item.confidence * 100).toFixed(1)}% Confidence
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                        <Clock className="w-3 h-3" />
                        {new Date(item.timestamp).toLocaleString([], { 
                          month: 'short', 
                          day: 'numeric', 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onDelete(item.id)
                      }}
                      className="p-2 opacity-0 group-hover:opacity-100 hover:bg-red-500/10 hover:text-red-500 rounded-xl transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="p-2 bg-white/5 rounded-xl group-hover:bg-blue-500/20 group-hover:text-blue-400 transition-all">
                      <ChevronRight className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

export default HistorySection
