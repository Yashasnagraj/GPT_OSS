import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import {
  Satellite,
  Map,
  MessageSquare,
  Database,
  Target,
  Activity
} from 'lucide-react'

const navItems = [
  { name: 'Dashboard', path: '/', icon: Activity },
  { name: 'Classification', path: '/classification', icon: Target },
  { name: 'Change Detection', path: '/change-detection', icon: Map },
  { name: 'EO Q&A', path: '/qa', icon: MessageSquare },
  { name: 'Dataset Explorer', path: '/explorer', icon: Database },
]

export default function Sidebar() {
  const location = useLocation()
  const [hoveredItem, setHoveredItem] = useState(null)

  return (
    <motion.aside
      initial={{ x: -300 }}
      animate={{ x: 0 }}
      className="fixed left-0 top-0 h-screen w-72 glass-panel border-r border-white/10 z-40"
    >
      {/* ISRO Logo Section */}
      <div className="p-6 border-b border-white/10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4"
        >
          <div className="relative">
            <Satellite className="w-12 h-12 text-isro-saffron animate-pulse-slow" />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 border-2 border-isro-neon-blue/30 rounded-full"
            />
          </div>
          <div>
            <h1 className="text-2xl font-orbitron font-bold bg-gradient-to-r from-isro-saffron to-isro-neon-blue bg-clip-text text-transparent">
              ISRO
            </h1>
            <p className="text-xs text-isro-satellite-gray font-inter">EO Vision Platform</p>
          </div>
        </motion.div>
      </div>

      {/* Mission Panel Navigation */}
      <nav className="p-4 space-y-2">
        <p className="text-xs font-orbitron text-isro-satellite-gray mb-4 px-4">MISSION CONTROL</p>
        {navItems.map((item, index) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path

          return (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              onHoverStart={() => setHoveredItem(item.name)}
              onHoverEnd={() => setHoveredItem(null)}
            >
              <Link
                to={item.path}
                className={`
                  relative flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300
                  ${isActive
                    ? 'bg-gradient-to-r from-isro-neon-blue/20 to-isro-cosmic-purple/20 border border-isro-neon-blue/50 shadow-[0_0_20px_rgba(0,217,255,0.3)]'
                    : 'hover:bg-white/5 border border-transparent'
                  }
                `}
              >
                {/* Control Panel Switch Animation */}
                <motion.div
                  animate={{
                    scale: isActive || hoveredItem === item.name ? 1.1 : 1,
                    rotate: isActive ? 0 : hoveredItem === item.name ? 15 : 0
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 10 }}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-isro-neon-blue' : 'text-isro-satellite-gray'}`} />
                </motion.div>

                <span className={`font-inter ${isActive ? 'text-white font-semibold' : 'text-isro-satellite-gray'}`}>
                  {item.name}
                </span>

                {/* Active Indicator */}
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-isro-neon-blue to-isro-cosmic-purple rounded-l-full"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}

                {/* Hover Glow Effect */}
                {hoveredItem === item.name && !isActive && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-gradient-to-r from-isro-neon-blue/10 to-isro-cosmic-purple/10 rounded-xl blur-sm -z-10"
                  />
                )}
              </Link>
            </motion.div>
          )
        })}
      </nav>

      {/* Mission Status Footer */}
      <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-white/10">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-isro-satellite-gray font-inter">System Status</span>
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-2 h-2 bg-isro-aurora-green rounded-full shadow-[0_0_10px_rgba(6,255,165,0.8)]"
            />
          </div>
          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-isro-neon-blue to-isro-aurora-green"
            />
          </div>
          <p className="text-xs text-isro-satellite-gray font-mono">ALL SYSTEMS OPERATIONAL</p>
        </div>
      </div>
    </motion.aside>
  )
}
