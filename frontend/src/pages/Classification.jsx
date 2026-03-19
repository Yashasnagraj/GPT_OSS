import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, Image as ImageIcon, Loader2, CheckCircle2, XCircle } from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import api from '../services/api'

const LAND_COVER_CLASSES = [
  'AnnualCrop', 'Forest', 'HerbaceousVegetation', 'Highway',
  'Industrial', 'Pasture', 'PermanentCrop', 'Residential',
  'River', 'SeaLake'
]

const CLASS_COLORS = [
  '#FF9933', '#06FFA5', '#00D9FF', '#7B2CBF',
  '#FFD60A', '#FF006E', '#8338EC', '#3A86FF',
  '#00B4D8', '#0077B6'
]

export default function Classification() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [result, setResult] = useState(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleFileSelect = (file) => {
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file)
      const reader = new FileReader()
      reader.onloadend = () => setPreview(reader.result)
      reader.readAsDataURL(file)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    handleFileSelect(file)
  }

  const handleClassify = async () => {
    if (!selectedFile) return

    setIsProcessing(true)

    try {
      // Call real API
      const result = await api.classifyImage(selectedFile)

      // Add colors to probabilities
      const probabilitiesWithColors = result.all_probabilities.map((item, idx) => ({
        ...item,
        color: CLASS_COLORS[idx % CLASS_COLORS.length]
      }))

      setResult({
        predicted_class: result.predicted_class,
        confidence: result.confidence,
        all_probabilities: probabilitiesWithColors
      })
    } catch (error) {
      console.error('Classification error:', error)
      alert(`Classification failed: ${error.message}`)
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-orbitron font-bold text-white mb-2">
          Land Cover Classification
        </h1>
        <p className="text-isro-satellite-gray font-inter">
          EuroSAT-trained ResNet50 classifier with 96.26% accuracy
        </p>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upload Panel */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-4"
        >
          {/* Hologram Upload Zone */}
          <div
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
            onDragLeave={() => setIsDragging(false)}
            className={`
              relative glass-panel p-8 border-2 border-dashed rounded-2xl transition-all duration-300
              ${isDragging ? 'border-isro-neon-blue bg-isro-neon-blue/10 scale-105' : 'border-white/20'}
              ${preview ? 'border-isro-aurora-green' : ''}
            `}
          >
            {/* Hologram Effect */}
            <motion.div
              animate={{
                opacity: isDragging ? [0.3, 0.6, 0.3] : 0,
                scale: isDragging ? [1, 1.05, 1] : 1
              }}
              transition={{ duration: 1, repeat: Infinity }}
              className="absolute inset-0 bg-gradient-to-br from-isro-neon-blue/20 to-isro-cosmic-purple/20 rounded-2xl"
            />

            <div className="relative z-10 text-center">
              {!preview ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-4"
                >
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="inline-block p-6 rounded-2xl bg-gradient-to-br from-isro-neon-blue/20 to-isro-cosmic-purple/20"
                  >
                    <Upload className="w-12 h-12 text-isro-neon-blue" />
                  </motion.div>
                  <div>
                    <h3 className="text-xl font-orbitron font-bold text-white mb-2">
                      Upload Satellite Image
                    </h3>
                    <p className="text-isro-satellite-gray text-sm mb-4">
                      Drag & drop or click to select Sentinel-2 imagery
                    </p>
                  </div>
                  <label className="mission-button inline-block cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileSelect(e.target.files[0])}
                      className="hidden"
                    />
                    Select Image
                  </label>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-4"
                >
                  <div className="relative group">
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-full h-64 object-cover rounded-xl border border-isro-neon-blue/30"
                    />
                    <motion.div
                      initial={{ opacity: 0 }}
                      whileHover={{ opacity: 1 }}
                      className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent rounded-xl flex items-end p-4"
                    >
                      <button
                        onClick={() => { setPreview(null); setSelectedFile(null); setResult(null) }}
                        className="text-white text-sm font-inter flex items-center gap-2 hover:text-red-400 transition-colors"
                      >
                        <XCircle className="w-4 h-4" />
                        Remove
                      </button>
                    </motion.div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleClassify}
                    disabled={isProcessing}
                    className="mission-button w-full disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isProcessing ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Processing...
                      </span>
                    ) : (
                      'Classify Image'
                    )}
                  </motion.button>
                </motion.div>
              )}
            </div>
          </div>

          {/* Model Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-panel p-4 border border-white/10"
          >
            <h4 className="text-sm font-orbitron text-isro-satellite-gray mb-3">Model Specifications</h4>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-isro-satellite-gray mb-1">Architecture</p>
                <p className="text-white font-mono">ResNet50</p>
              </div>
              <div>
                <p className="text-isro-satellite-gray mb-1">Accuracy</p>
                <p className="text-isro-aurora-green font-mono font-bold">96.26%</p>
              </div>
              <div>
                <p className="text-isro-satellite-gray mb-1">Classes</p>
                <p className="text-white font-mono">10</p>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Results Panel */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-4"
        >
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-4"
              >
                {/* Classification Result */}
                <div className="glass-panel p-6 border border-isro-aurora-green/30">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="text-isro-satellite-gray text-sm mb-1">Predicted Class</p>
                      <h3 className="text-2xl font-orbitron font-bold text-white">
                        {result.predicted_class}
                      </h3>
                    </div>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200 }}
                    >
                      <CheckCircle2 className="w-8 h-8 text-isro-aurora-green" />
                    </motion.div>
                  </div>

                  {/* Confidence Gauge */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-isro-satellite-gray">Confidence</span>
                      <span className="text-white font-mono font-bold">{result.confidence}%</span>
                    </div>
                    <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${result.confidence}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-full bg-gradient-to-r from-isro-neon-blue to-isro-aurora-green rounded-full"
                      />
                    </div>
                  </div>
                </div>

                {/* Probability Distribution */}
                <div className="glass-panel p-6 border border-white/10">
                  <h4 className="text-lg font-orbitron font-bold text-white mb-4">
                    Class Probabilities
                  </h4>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={result.all_probabilities}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {result.all_probabilities.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(0, 8, 20, 0.9)',
                          border: '1px solid rgba(0, 217, 255, 0.3)',
                          borderRadius: '8px',
                          color: 'white'
                        }}
                      />
                      <Legend
                        wrapperStyle={{ fontSize: '12px', color: 'white' }}
                        formatter={(value) => <span className="text-white">{value}</span>}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Top Predictions */}
                <div className="glass-panel p-6 border border-white/10">
                  <h4 className="text-lg font-orbitron font-bold text-white mb-4">
                    Top Predictions
                  </h4>
                  <div className="space-y-3">
                    {result.all_probabilities.slice(0, 5).map((item, idx) => (
                      <motion.div
                        key={item.name}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="flex items-center gap-3"
                      >
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <div className="flex-1">
                          <div className="flex justify-between mb-1">
                            <span className="text-sm text-white font-inter">{item.name}</span>
                            <span className="text-sm text-isro-satellite-gray font-mono">
                              {item.value.toFixed(2)}%
                            </span>
                          </div>
                          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${item.value}%` }}
                              transition={{ duration: 0.8, delay: idx * 0.1 }}
                              className="h-full rounded-full"
                              style={{ backgroundColor: item.color }}
                            />
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-panel p-12 border border-white/10 text-center"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="inline-block p-6 rounded-2xl bg-gradient-to-br from-isro-neon-blue/10 to-isro-cosmic-purple/10 mb-4"
                >
                  <ImageIcon className="w-12 h-12 text-isro-satellite-gray" />
                </motion.div>
                <h3 className="text-xl font-orbitron font-bold text-isro-satellite-gray mb-2">
                  Awaiting Classification
                </h3>
                <p className="text-sm text-isro-satellite-gray">
                  Upload an image to begin analysis
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}
