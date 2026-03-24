import React from 'react'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts'
import { ShieldCheck, AlertCircle, TrendingUp, Info } from 'lucide-react'

const ResultsView = ({ result }) => {
  if (!result) return null

  const status = result.status || (result.prediction.toLowerCase() === 'malignant' ? 'malignant' : 'benign')
  const isMalignant = status === 'malignant'
  const isNormal = status === 'normal'
  const confidence = result.confidence * 100
  
  const getStatusColor = () => {
    if (isMalignant) return 'rose'
    if (isNormal) return 'blue'
    return 'emerald'
  }

  const color = getStatusColor()
  
  const chartData = Object.entries(result.probabilities).map(([key, value]) => ({
    name: key,
    value: value * 100
  }))

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-5xl mx-auto mt-12"
    >
      {/* Primary Result Card */}
      <motion.div variants={item} className="glass-card rounded-[2.5rem] p-10 relative overflow-hidden group shadow-2xl border-white/5">
        <div className={`absolute -top-24 -right-24 w-64 h-64 blur-[80px] opacity-20 transition-all duration-1000 group-hover:opacity-40 ${isMalignant ? 'bg-rose-500' : (isNormal ? 'bg-blue-500' : 'bg-emerald-500')}`} />
        
        <div className="relative z-10">
          <div className="flex items-center gap-5 mb-8">
            <div className={`p-4 rounded-[1.5rem] shadow-inner ${isMalignant ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20' : (isNormal ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20')}`}>
              {isMalignant ? <AlertCircle className="w-8 h-8" /> : (isNormal ? <Info className="w-8 h-8" /> : <ShieldCheck className="w-8 h-8" />)}
            </div>
            <div>
              <p className="text-gray-400/60 text-xs font-bold uppercase tracking-[0.2em] mb-1">System Conclusion</p>
              <h2 className={`text-4xl md:text-5xl font-black font-['Outfit'] tracking-tighter ${isMalignant ? 'text-rose-500' : (isNormal ? 'text-blue-400' : 'text-emerald-500')}`}>
                {result.prediction}
              </h2>
            </div>
          </div>

          <div className="space-y-8">
            <div>
              <div className="flex justify-between items-end mb-3 px-1">
                <span className="text-gray-400 text-sm font-medium">Model Certainty</span>
                <span className="text-3xl font-black font-['Outfit'] tabular-nums tracking-tighter">
                  {confidence.toFixed(1)}<span className="text-sm opacity-50 ml-0.5">%</span>
                </span>
              </div>
              <div className="h-4 bg-white/[0.03] rounded-full overflow-hidden p-1 border border-white/5">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${confidence}%` }}
                  transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
                  className={`h-full rounded-full shadow-[0_0_20px_rgba(0,0,0,0.5)] ${isMalignant ? 'bg-gradient-to-r from-rose-600 to-rose-400' : (isNormal ? 'bg-gradient-to-r from-blue-600 to-blue-400' : 'bg-gradient-to-r from-emerald-600 to-emerald-400')}`}
                />
              </div>
            </div>

            <div className="flex items-start gap-4 p-5 bg-white/[0.02] rounded-3xl border border-white/5 backdrop-blur-sm group-hover:bg-white/[0.04] transition-colors">
              <div className={`p-2 rounded-xl mt-0.5 ${isNormal ? 'bg-blue-500/10 text-blue-400' : (isMalignant ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400')}`}>
                <Info className="w-5 h-5" />
              </div>
              <p className="text-[15px] text-gray-300/90 leading-relaxed font-medium">
                {isMalignant 
                  ? "Analysis detected abnormal cellular structures consistent with malignancy. Further clinical investigation is highly recommended."
                  : isNormal 
                    ? "Inconclusive or Healthy patterns identified. Confidence levels suggest no significant signs of malignancy were detected."
                    : "The neural network identified patterns characteristic of benign tissue. No signs of malignancy were detected in this analysis."}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Chart Card */}
      <motion.div variants={item} className="glass-card rounded-[2.5rem] p-10 flex flex-col border-white/5">
        <div className="flex items-center gap-3 mb-8">
          <TrendingUp className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-semibold">Probability Distribution</h3>
        </div>
        
        <div className="flex-1 w-full min-h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ left: 40, right: 60, top: 20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255,255,255,0.05)" />
              <XAxis type="number" hide domain={[0, 100]} />
              <YAxis 
                type="category" 
                dataKey="name" 
                stroke="#fff" 
                fontSize={14} 
                fontWeight={600}
                tickLine={false} 
                axisLine={false} 
                width={80}
              />
              <Tooltip 
                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                contentStyle={{ 
                  backgroundColor: '#161618', 
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  color: '#fff' 
                }}
              />
              <Bar 
                dataKey="value" 
                radius={[0, 8, 8, 0]} 
                barSize={40}
              >
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.name.toLowerCase() === 'malignant' ? '#f43f5e' : '#10b981'} 
                  />
                ))}
                <LabelList 
                  dataKey="value" 
                  position="right" 
                  formatter={(v) => `${v.toFixed(1)}%`}
                  style={{ fill: '#fff', fontSize: '14px', fontWeight: 'bold' }}
                  offset={15}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Granular Metrics List */}
        <div className="mt-6 pt-6 border-t border-white/5 space-y-3">
          {chartData.sort((a, b) => b.value - a.value).map((item) => (
            <div key={item.name} className="flex justify-between items-center px-2 py-2 rounded-xl hover:bg-white/[0.02] transition-colors">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${item.name.toLowerCase() === 'malignant' ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                <span className="font-semibold text-gray-200">{item.name}</span>
              </div>
              <span className={`font-black tabular-nums tracking-tighter ${item.name.toLowerCase() === 'malignant' ? 'text-rose-400' : 'text-emerald-400'}`}>
                {item.value.toFixed(2)}%
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}

export default ResultsView
