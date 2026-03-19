import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  Target,
  Map,
  MessageSquare,
  Database,
  TrendingUp,
  Satellite,
  Activity,
  Layers
} from 'lucide-react'

const modules = [
  {
    id: 'classification',
    title: 'Land Cover Classification',
    description: 'EuroSAT-trained classifier with 96.26% accuracy',
    icon: Target,
    gradient: 'from-isro-neon-blue to-blue-600',
    stats: { accuracy: '96.26%', classes: 10, model: 'ResNet50' },
    path: '/classification'
  },
  {
    id: 'change-detection',
    title: 'Change Detection',
    description: 'Multi-temporal analysis for landscape changes',
    icon: Map,
    gradient: 'from-isro-cosmic-purple to-purple-600',
    stats: { algorithm: 'CV2', temporal: 'Multi-date', output: 'Diff Maps' },
    path: '/change-detection'
  },
  {
    id: 'qa',
    title: 'EO Q&A Assistant',
    description: 'Falcon-7B LoRA fine-tuned for Earth Observation',
    icon: MessageSquare,
    gradient: 'from-isro-aurora-green to-green-600',
    stats: { model: 'Falcon-7B', training: 'LoRA', domain: 'EO' },
    path: '/qa'
  },
  {
    id: 'explorer',
    title: 'Dataset Explorer',
    description: 'Browse 27,000+ Sentinel-2 imagery',
    icon: Database,
    gradient: 'from-isro-saffron to-orange-600',
    stats: { images: '27K+', source: 'Sentinel-2', bands: '13' },
    path: '/explorer'
  }
]

const stats = [
  { label: 'Total Images', value: '27,000+', icon: Layers },
  { label: 'Classification Accuracy', value: '96.26%', icon: TrendingUp },
  { label: 'Active Satellites', value: 'Sentinel-2', icon: Satellite },
  { label: 'Model Status', value: 'Operational', icon: Activity }
]

export default function Dashboard() {
  const navigate = useNavigate()

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2"
      >
        <h1 className="text-4xl font-orbitron font-bold bg-gradient-to-r from-isro-saffron via-isro-neon-blue to-isro-cosmic-purple bg-clip-text text-transparent">
          Mission Control Dashboard
        </h1>
        <p className="text-isro-satellite-gray font-inter">
          Earth Observation AI Platform powered by multimodal vision models
        </p>
      </motion.div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass-panel p-4 border border-white/10 hover:border-isro-neon-blue/30 transition-all duration-300"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-isro-satellite-gray text-sm font-inter mb-1">{stat.label}</p>
                  <p className="text-2xl font-orbitron font-bold text-white">{stat.value}</p>
                </div>
                <div className="p-2 rounded-lg bg-isro-neon-blue/10">
                  <Icon className="w-5 h-5 text-isro-neon-blue" />
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Module Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {modules.map((module, index) => {
          const Icon = module.icon
          return (
            <motion.div
              key={module.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.15 }}
              whileHover={{ scale: 1.02 }}
              onClick={() => navigate(module.path)}
              className="hologram-card group cursor-pointer overflow-hidden relative"
            >
              {/* Background Gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${module.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />

              {/* Animated Border */}
              <motion.div
                className="absolute inset-0 rounded-2xl"
                initial={{ background: 'linear-gradient(90deg, transparent, transparent)' }}
                whileHover={{
                  background: [
                    'linear-gradient(0deg, rgba(0,217,255,0.3) 0%, transparent 50%, transparent 100%)',
                    'linear-gradient(90deg, transparent 0%, rgba(0,217,255,0.3) 50%, transparent 100%)',
                    'linear-gradient(180deg, transparent 0%, transparent 50%, rgba(0,217,255,0.3) 100%)',
                    'linear-gradient(270deg, transparent 0%, rgba(0,217,255,0.3) 50%, transparent 100%)',
                    'linear-gradient(0deg, rgba(0,217,255,0.3) 0%, transparent 50%, transparent 100%)',
                  ]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              />

              <div className="relative z-10">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <motion.div
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                    className={`p-3 rounded-xl bg-gradient-to-br ${module.gradient}`}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </motion.div>

                  <motion.div
                    animate={{
                      boxShadow: [
                        '0 0 20px rgba(0,217,255,0.3)',
                        '0 0 40px rgba(0,217,255,0.6)',
                        '0 0 20px rgba(0,217,255,0.3)'
                      ]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="px-3 py-1 rounded-full bg-isro-neon-blue/10 border border-isro-neon-blue/30"
                  >
                    <span className="text-xs font-mono text-isro-neon-blue">READY</span>
                  </motion.div>
                </div>

                {/* Content */}
                <h3 className="text-xl font-orbitron font-bold text-white mb-2">
                  {module.title}
                </h3>
                <p className="text-isro-satellite-gray text-sm font-inter mb-4">
                  {module.description}
                </p>

                {/* Stats */}
                <div className="flex gap-4 flex-wrap">
                  {Object.entries(module.stats).map(([key, value]) => (
                    <div key={key} className="flex flex-col">
                      <span className="text-xs text-isro-satellite-gray uppercase font-mono">
                        {key}
                      </span>
                      <span className="text-sm font-semibold text-white font-mono">
                        {value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Hover Action */}
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  whileHover={{ opacity: 1, x: 0 }}
                  className="absolute bottom-6 right-6 flex items-center gap-2 text-isro-neon-blue"
                >
                  <span className="text-sm font-orbitron">LAUNCH</span>
                  <motion.div
                    animate={{ x: [0, 5, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    →
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Mission Briefing */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="glass-panel p-6 border border-isro-neon-blue/20"
      >
        <h3 className="text-lg font-orbitron font-bold text-white mb-3 flex items-center gap-2">
          <Activity className="w-5 h-5 text-isro-neon-blue" />
          Mission Briefing
        </h3>
        <div className="grid md:grid-cols-3 gap-6 text-sm">
          <div className="space-y-1">
            <p className="text-isro-satellite-gray">Dataset</p>
            <p className="text-white font-inter">EuroSAT RGB (27,000 images)</p>
          </div>
          <div className="space-y-1">
            <p className="text-isro-satellite-gray">Models</p>
            <p className="text-white font-inter">ResNet50 Classifier + Falcon-7B LoRA</p>
          </div>
          <div className="space-y-1">
            <p className="text-isro-satellite-gray">Platform</p>
            <p className="text-white font-inter">Multimodal EO Vision AI System</p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
