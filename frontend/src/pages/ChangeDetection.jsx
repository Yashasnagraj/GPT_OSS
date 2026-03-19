import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, MapPin, Calendar, Loader2, Info, Eye, EyeOff } from 'lucide-react'
import api from '../services/api'

export default function ChangeDetection() {
  const [beforeImage, setBeforeImage] = useState(null)
  const [afterImage, setAfterImage] = useState(null)
  const [beforeFile, setBeforeFile] = useState(null)
  const [afterFile, setAfterFile] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [result, setResult] = useState(null)
  const [showOverlay, setShowOverlay] = useState(true)
  const [sliderPosition, setSliderPosition] = useState(50)

  const handleImageUpload = (file, type) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onloadend = () => {
        if (type === 'before') {
          setBeforeImage(reader.result)
          setBeforeFile(file)
        } else {
          setAfterImage(reader.result)
          setAfterFile(file)
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDetectChanges = async () => {
    if (!beforeFile || !afterFile) return

    setIsProcessing(true)

    try {
      const result = await api.detectChanges(beforeFile, afterFile)

      setResult({
        changePercentage: result.change_percentage,
        changedPixels: result.changed_pixels || 0,
        totalPixels: result.total_pixels || 0,
        detectedChanges: result.detectedChanges || [],
        before_caption: result.before_caption,
        after_caption: result.after_caption,
        change_level: result.change_level,
        similarity: result.similarity
      })
    } catch (error) {
      console.error('Change detection error:', error)
      alert(`Change detection failed: ${error.message}`)
    } finally {
      setIsProcessing(false)
    }
  }

  const ImageUploadCard = ({ title, image, onUpload, icon: Icon, date }) => (
    <div className="glass-panel p-6 border border-white/10">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Icon className="w-5 h-5 text-isro-neon-blue" />
          <h3 className="text-lg font-orbitron font-bold text-white">{title}</h3>
        </div>
        {date && (
          <div className="flex items-center gap-1 text-xs text-isro-satellite-gray">
            <Calendar className="w-3 h-3" />
            {date}
          </div>
        )}
      </div>

      {!image ? (
        <label className="block cursor-pointer">
          <div className="border-2 border-dashed border-white/20 rounded-xl p-8 hover:border-isro-neon-blue/50 transition-all duration-300 hover:bg-white/5">
            <div className="text-center">
              <Upload className="w-10 h-10 text-isro-satellite-gray mx-auto mb-3" />
              <p className="text-sm text-isro-satellite-gray">Click to upload</p>
            </div>
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => onUpload(e.target.files[0], title.toLowerCase().includes('before') ? 'before' : 'after')}
            className="hidden"
          />
        </label>
      ) : (
        <div className="relative group">
          <img src={image} alt={title} className="w-full h-64 object-cover rounded-xl" />
          <motion.div
            initial={{ opacity: 0 }}
            whileHover={{ opacity: 1 }}
            className="absolute inset-0 bg-black/60 rounded-xl flex items-center justify-center"
          >
            <button
              onClick={() => title.toLowerCase().includes('before') ? setBeforeImage(null) : setAfterImage(null)}
              className="px-4 py-2 rounded-full bg-red-500/20 border border-red-500/50 text-red-400 text-sm font-inter hover:bg-red-500/30 transition-colors"
            >
              Remove
            </button>
          </motion.div>
        </div>
      )}
    </div>
  )

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-orbitron font-bold text-white mb-2">
          Change Detection
        </h1>
        <p className="text-isro-satellite-gray font-inter">
          Multi-temporal analysis for landscape transformation monitoring
        </p>
      </motion.div>

      {/* Upload Section */}
      <div className="grid lg:grid-cols-2 gap-6">
        <ImageUploadCard
          title="Before Image"
          image={beforeImage}
          onUpload={handleImageUpload}
          icon={MapPin}
          date="2020-03-15"
        />
        <ImageUploadCard
          title="After Image"
          image={afterImage}
          onUpload={handleImageUpload}
          icon={MapPin}
          date="2024-03-15"
        />
      </div>

      {/* Process Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleDetectChanges}
        disabled={!beforeImage || !afterImage || isProcessing}
        className="mission-button w-full disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isProcessing ? (
          <span className="flex items-center justify-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin" />
            Analyzing Changes...
          </span>
        ) : (
          'Detect Changes'
        )}
      </motion.button>

      {/* Results Section */}
      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            {/* Split Panel Comparison */}
            <div className="glass-panel p-6 border border-isro-neon-blue/30">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-orbitron font-bold text-white">
                  Visual Comparison
                </h3>
                <button
                  onClick={() => setShowOverlay(!showOverlay)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm text-white hover:bg-white/10 transition-colors"
                >
                  {showOverlay ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  {showOverlay ? 'Hide' : 'Show'} Overlay
                </button>
              </div>

              <div className="relative h-96 rounded-xl overflow-hidden border border-white/10">
                {/* Before/After Split View */}
                <div className="absolute inset-0 flex">
                  <motion.div
                    className="relative overflow-hidden"
                    style={{ width: `${sliderPosition}%` }}
                  >
                    <img src={beforeImage} alt="Before" className="absolute inset-0 w-full h-full object-cover" />
                    <div className="absolute bottom-4 left-4 px-3 py-1.5 rounded-full bg-isro-neon-blue/90 text-white text-sm font-orbitron">
                      Before
                    </div>
                    {result.before_caption && (
                      <div className="absolute top-4 left-4 px-3 py-2 rounded-lg bg-black/60 backdrop-blur-sm text-white text-xs max-w-[80%]">
                        📝 {result.before_caption}
                      </div>
                    )}
                  </motion.div>

                  <motion.div
                    className="relative flex-1 overflow-hidden"
                  >
                    <img src={afterImage} alt="After" className="absolute inset-0 w-full h-full object-cover" />
                    <div className="absolute bottom-4 right-4 px-3 py-1.5 rounded-full bg-isro-cosmic-purple/90 text-white text-sm font-orbitron">
                      After
                    </div>
                    {result.after_caption && (
                      <div className="absolute top-4 right-4 px-3 py-2 rounded-lg bg-black/60 backdrop-blur-sm text-white text-xs max-w-[80%] text-right">
                        📝 {result.after_caption}
                      </div>
                    )}

                    {/* Change Overlay */}
                    {showOverlay && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.6 }}
                        className="absolute inset-0 bg-gradient-to-br from-red-500/40 to-orange-500/40"
                      >
                        <svg className="w-full h-full">
                          <motion.circle
                            initial={{ r: 0 }}
                            animate={{ r: 50 }}
                            transition={{ duration: 1, repeat: Infinity, repeatType: "reverse" }}
                            cx="30%"
                            cy="40%"
                            fill="rgba(255, 0, 0, 0.5)"
                          />
                          <motion.rect
                            initial={{ width: 0, height: 0 }}
                            animate={{ width: 100, height: 100 }}
                            transition={{ duration: 1, repeat: Infinity, repeatType: "reverse" }}
                            x="60%"
                            y="30%"
                            fill="rgba(255, 165, 0, 0.5)"
                          />
                        </svg>
                      </motion.div>
                    )}
                  </motion.div>
                </div>

                {/* Slider Control */}
                <div className="absolute inset-y-0 left-0 right-0 pointer-events-none">
                  <motion.div
                    className="absolute inset-y-0 pointer-events-auto"
                    style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
                  >
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={sliderPosition}
                      onChange={(e) => setSliderPosition(e.target.value)}
                      className="absolute top-1/2 -translate-y-1/2 w-96 -rotate-90 opacity-0 cursor-ew-resize"
                      style={{ height: '100%' }}
                    />
                    <div className="h-full w-1 bg-white shadow-[0_0_20px_rgba(255,255,255,0.8)]">
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white shadow-[0_0_30px_rgba(255,255,255,0.9)] flex items-center justify-center">
                        <div className="w-4 h-4 border-2 border-isro-deep-space rounded-full" />
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>

            {/* AI Analysis Section */}
            {(result.before_caption || result.after_caption) && (
              <div className="glass-panel p-6 border border-white/10">
                <h3 className="text-lg font-orbitron font-bold text-white mb-4 flex items-center gap-2">
                  🤖 AI Analysis (BLIP Captions)
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-isro-satellite-gray text-sm mb-2">Before Image:</p>
                    <p className="text-white font-inter bg-white/5 p-3 rounded-lg">
                      "{result.before_caption || 'Loading...'}"
                    </p>
                  </div>
                  <div>
                    <p className="text-isro-satellite-gray text-sm mb-2">After Image:</p>
                    <p className="text-white font-inter bg-white/5 p-3 rounded-lg">
                      "{result.after_caption || 'Loading...'}"
                    </p>
                  </div>
                </div>
                {result.similarity !== undefined && (
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <p className="text-isro-satellite-gray text-sm mb-2">CLIP Similarity Score:</p>
                    <div className="flex items-center gap-4">
                      <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-red-500 to-green-500 rounded-full"
                          style={{ width: `${result.similarity * 100}%` }}
                        />
                      </div>
                      <span className="text-white font-mono font-bold">{(result.similarity * 100).toFixed(1)}%</span>
                    </div>
                    <p className="text-xs text-isro-satellite-gray mt-2">
                      Lower similarity = More change detected
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Change Statistics */}
            <div className="grid md:grid-cols-3 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass-panel p-6 border border-white/10"
              >
                <p className="text-isro-satellite-gray text-sm mb-2">Total Change</p>
                <p className="text-3xl font-orbitron font-bold text-isro-saffron">
                  {result.changePercentage}%
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-panel p-6 border border-white/10"
              >
                <p className="text-isro-satellite-gray text-sm mb-2">Changed Area</p>
                <p className="text-3xl font-orbitron font-bold text-isro-neon-blue">
                  {(result.changedPixels / 1000).toFixed(1)}K
                </p>
                <p className="text-xs text-isro-satellite-gray mt-1">pixels</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="glass-panel p-6 border border-white/10"
              >
                <p className="text-isro-satellite-gray text-sm mb-2">Analysis</p>
                <p className="text-3xl font-orbitron font-bold text-isro-aurora-green">
                  {result.detectedChanges.length}
                </p>
                <p className="text-xs text-isro-satellite-gray mt-1">changes detected</p>
              </motion.div>
            </div>

            {/* Detected Changes */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="glass-panel p-6 border border-white/10"
            >
              <div className="flex items-center gap-2 mb-4">
                <Info className="w-5 h-5 text-isro-neon-blue" />
                <h3 className="text-xl font-orbitron font-bold text-white">
                  Detected Changes
                </h3>
              </div>

              <div className="space-y-3">
                {result.detectedChanges.map((change, idx) => {
                  const severityColor = {
                    High: 'text-red-400 border-red-400/30 bg-red-400/10',
                    Medium: 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10',
                    Low: 'text-green-400 border-green-400/30 bg-green-400/10'
                  }[change.severity]

                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + idx * 0.1 }}
                      className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-2 h-2 rounded-full ${severityColor}`} />
                        <div>
                          <p className="text-white font-inter font-semibold">{change.type}</p>
                          <p className="text-sm text-isro-satellite-gray">Area: {change.area}</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full border text-xs font-mono ${severityColor}`}>
                        {change.severity}
                      </span>
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
