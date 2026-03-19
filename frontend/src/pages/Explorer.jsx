import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Filter, Grid3x3, List, Image as ImageIcon, Download, Eye, Loader } from 'lucide-react'

const LAND_COVER_CLASSES = [
  'All Classes',
  'AnnualCrop',
  'Forest',
  'HerbaceousVegetation',
  'Highway',
  'Industrial',
  'Pasture',
  'PermanentCrop',
  'Residential',
  'River',
  'SeaLake'
]

const API_BASE_URL = 'http://localhost:8000'

export default function Explorer() {
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedClass, setSelectedClass] = useState('All Classes')
  const [viewMode, setViewMode] = useState('grid')
  const [selectedImage, setSelectedImage] = useState(null)
  const [totalCount, setTotalCount] = useState(0)

  // Fetch images from API
  useEffect(() => {
    const fetchImages = async () => {
      setLoading(true)
      try {
        const classFilter = selectedClass === 'All Classes' ? 'All' : selectedClass
        const response = await fetch(
          `${API_BASE_URL}/api/dataset/images?class_filter=${classFilter}&limit=48&offset=0`
        )
        const data = await response.json()

        // Transform API response to match component format
        const transformedImages = data.images.map(img => ({
          id: img.id,
          class: img.class_name,
          filename: img.filename,
          resolution: img.resolution,
          bands: img.bands,
          date: img.date,
          location: img.location,
          imageUrl: `${API_BASE_URL}/api/dataset/image/${img.class_name}/${img.filename}`
        }))

        setImages(transformedImages)
        setTotalCount(data.total_count)
      } catch (error) {
        console.error('Failed to fetch images:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchImages()
  }, [selectedClass])

  const filteredImages = images.filter(img => {
    const matchesSearch = img.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         img.class.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesSearch
  })

  const ImageCard = ({ image }) => (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -5 }}
      onClick={() => setSelectedImage(image)}
      className="group cursor-pointer"
    >
      <div className="glass-panel p-3 border border-white/10 hover:border-isro-neon-blue/50 transition-all duration-300 hover:shadow-[0_0_30px_rgba(0,217,255,0.2)]">
        {/* Real Image Container */}
        <div className="relative aspect-square rounded-lg overflow-hidden mb-3 bg-gradient-to-br from-isro-neon-blue/10 to-isro-cosmic-purple/10">
          {/* Actual satellite image */}
          <img
            src={image.imageUrl}
            alt={image.filename}
            className="absolute inset-0 w-full h-full object-cover"
            loading="lazy"
          />

          {/* Hologram scan effect on hover */}
          <motion.div
            initial={{ y: '-100%' }}
            whileHover={{ y: '100%' }}
            transition={{ duration: 0.6 }}
            className="absolute inset-x-0 h-8 bg-gradient-to-b from-transparent via-isro-neon-blue/30 to-transparent pointer-events-none"
          />

          {/* Overlay on hover */}
          <motion.div
            initial={{ opacity: 0 }}
            whileHover={{ opacity: 1 }}
            className="absolute inset-0 bg-black/60 flex items-center justify-center"
          >
            <div className="flex items-center gap-2 text-white">
              <Eye className="w-5 h-5" />
              <span className="text-sm font-inter">View Details</span>
            </div>
          </motion.div>

          {/* Class Badge */}
          <div className="absolute top-2 left-2 px-2 py-1 rounded-full bg-isro-neon-blue/90 backdrop-blur-sm">
            <span className="text-xs font-mono text-white">{image.class}</span>
          </div>
        </div>

        {/* Image Info */}
        <div className="space-y-1">
          <p className="text-sm text-white font-mono truncate">{image.filename}</p>
          <div className="flex items-center justify-between text-xs text-isro-satellite-gray">
            <span>{image.resolution}</span>
            <span>{image.bands}</span>
          </div>
        </div>
      </div>
    </motion.div>
  )

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-orbitron font-bold text-white mb-2">
          Dataset Explorer
        </h1>
        <p className="text-isro-satellite-gray font-inter">
          Browse {totalCount > 0 ? `${totalCount.toLocaleString()}+` : '27,000+'} Sentinel-2 images from EuroSAT dataset
        </p>
      </motion.div>

      {/* Controls */}
      <div className="glass-panel p-4 border border-white/10 space-y-4">
        {/* Search and View Toggle */}
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-isro-satellite-gray" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by filename or class..."
              className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-isro-satellite-gray focus:outline-none focus:border-isro-neon-blue/50 focus:ring-2 focus:ring-isro-neon-blue/20 font-inter transition-all"
            />
          </div>

          {/* View Mode Toggle */}
          <div className="flex gap-2 glass-panel p-1 border border-white/10">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-all ${
                viewMode === 'grid'
                  ? 'bg-isro-neon-blue/20 text-isro-neon-blue'
                  : 'text-isro-satellite-gray hover:text-white'
              }`}
            >
              <Grid3x3 className="w-5 h-5" />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all ${
                viewMode === 'list'
                  ? 'bg-isro-neon-blue/20 text-isro-neon-blue'
                  : 'text-isro-satellite-gray hover:text-white'
              }`}
            >
              <List className="w-5 h-5" />
            </motion.button>
          </div>
        </div>

        {/* Class Filter */}
        <div className="flex items-center gap-3 overflow-x-auto pb-2">
          <Filter className="w-4 h-4 text-isro-satellite-gray flex-shrink-0" />
          {LAND_COVER_CLASSES.map((cls) => (
            <motion.button
              key={cls}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedClass(cls)}
              className={`
                px-4 py-2 rounded-full font-inter text-sm whitespace-nowrap transition-all
                ${selectedClass === cls
                  ? 'bg-gradient-to-r from-isro-neon-blue to-isro-cosmic-purple text-white shadow-[0_0_20px_rgba(0,217,255,0.3)]'
                  : 'bg-white/5 text-isro-satellite-gray border border-white/10 hover:border-isro-neon-blue/30'
                }
              `}
            >
              {cls}
            </motion.button>
          ))}
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between pt-2 border-t border-white/10">
          <p className="text-sm text-isro-satellite-gray font-inter">
            Showing <span className="text-white font-semibold">{filteredImages.length}</span> of{' '}
            <span className="text-white font-semibold">{images.length}</span> images
          </p>
          <div className="flex items-center gap-4 text-xs text-isro-satellite-gray">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-isro-neon-blue rounded-full" />
              <span>10m Resolution</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-isro-cosmic-purple rounded-full" />
              <span>RGB Bands</span>
            </div>
          </div>
        </div>
      </div>

      {/* Image Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center space-y-4">
            <Loader className="w-12 h-12 text-isro-neon-blue animate-spin mx-auto" />
            <p className="text-isro-satellite-gray font-inter">Loading satellite imagery...</p>
          </div>
        </div>
      ) : (
        <AnimatePresence mode="popLayout">
          <motion.div
            layout
            className={`
              grid gap-4
              ${viewMode === 'grid'
                ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6'
                : 'grid-cols-1'
              }
            `}
          >
            {filteredImages.map((image) => (
              <ImageCard key={image.id} image={image} />
            ))}
          </motion.div>
        </AnimatePresence>
      )}

      {/* Image Detail Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-8"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel p-6 border border-isro-neon-blue/30 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="grid md:grid-cols-2 gap-6">
                {/* Image Preview */}
                <div className="relative aspect-square rounded-xl overflow-hidden bg-gradient-to-br from-isro-neon-blue/10 to-isro-cosmic-purple/10">
                  <img
                    src={selectedImage.imageUrl}
                    alt={selectedImage.filename}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button className="p-2 rounded-lg bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-colors">
                      <Download className="w-5 h-5 text-white" />
                    </button>
                  </div>
                </div>

                {/* Image Details */}
                <div className="space-y-6">
                  <div>
                    <h3 className="text-2xl font-orbitron font-bold text-white mb-2">
                      {selectedImage.class}
                    </h3>
                    <p className="text-isro-satellite-gray font-mono text-sm">
                      {selectedImage.filename}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="glass-panel p-4 border border-white/10">
                      <p className="text-isro-satellite-gray text-sm mb-2">Specifications</p>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-isro-satellite-gray">Resolution</p>
                          <p className="text-white font-mono">{selectedImage.resolution}</p>
                        </div>
                        <div>
                          <p className="text-isro-satellite-gray">Bands</p>
                          <p className="text-white font-mono">{selectedImage.bands}</p>
                        </div>
                      </div>
                    </div>

                    <div className="glass-panel p-4 border border-white/10">
                      <p className="text-isro-satellite-gray text-sm mb-2">Location & Time</p>
                      <div className="space-y-2 text-sm">
                        <div>
                          <p className="text-isro-satellite-gray">Coordinates</p>
                          <p className="text-white font-mono">{selectedImage.location}</p>
                        </div>
                        <div>
                          <p className="text-isro-satellite-gray">Acquisition Date</p>
                          <p className="text-white font-mono">{selectedImage.date}</p>
                        </div>
                      </div>
                    </div>

                    <div className="glass-panel p-4 border border-white/10">
                      <p className="text-isro-satellite-gray text-sm mb-2">Classification</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1">
                          <p className="text-white font-inter font-semibold">{selectedImage.class}</p>
                          <p className="text-xs text-isro-satellite-gray mt-1">Land Cover Type</p>
                        </div>
                        <div className="px-3 py-1 rounded-full bg-isro-aurora-green/20 border border-isro-aurora-green/40">
                          <span className="text-xs font-mono text-isro-aurora-green">VERIFIED</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedImage(null)}
                    className="mission-button w-full"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
