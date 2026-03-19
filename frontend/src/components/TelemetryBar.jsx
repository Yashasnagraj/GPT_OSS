import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Cpu, HardDrive, Zap, Clock, Wifi } from 'lucide-react'

export default function TelemetryBar() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [cpuUsage] = useState(45)
  const [gpuUsage] = useState(72)
  const [loraProgress] = useState(0) // Will be updated from backend

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const formatMissionTime = (date) => {
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    const seconds = String(date.getSeconds()).padStart(2, '0')
    return `${hours}:${minutes}:${seconds}`
  }

  const indicators = [
    {
      icon: Cpu,
      label: 'CPU',
      value: `${cpuUsage}%`,
      status: cpuUsage > 80 ? 'critical' : cpuUsage > 60 ? 'warning' : 'normal'
    },
    {
      icon: Zap,
      label: 'GPU',
      value: `${gpuUsage}%`,
      status: gpuUsage > 80 ? 'critical' : gpuUsage > 60 ? 'warning' : 'normal'
    },
    {
      icon: HardDrive,
      label: 'LoRA',
      value: loraProgress > 0 ? `${loraProgress}%` : 'Ready',
      status: loraProgress > 0 ? 'active' : 'normal'
    },
    {
      icon: Wifi,
      label: 'Link',
      value: 'Active',
      status: 'normal'
    }
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case 'critical': return 'text-red-400 border-red-400/50'
      case 'warning': return 'text-yellow-400 border-yellow-400/50'
      case 'active': return 'text-isro-neon-blue border-isro-neon-blue/50'
      default: return 'text-isro-aurora-green border-isro-aurora-green/50'
    }
  }

  return (
    <motion.div
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-72 right-0 h-16 glass-panel border-b border-white/10 z-30 flex items-center justify-between px-6"
    >
      {/* Mission Timer */}
      <div className="flex items-center gap-4">
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-3 h-3 bg-isro-aurora-green rounded-full shadow-[0_0_15px_rgba(6,255,165,0.8)]"
        />
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-isro-satellite-gray" />
          <span className="font-orbitron text-lg font-bold text-white tabular-nums">
            {formatMissionTime(currentTime)}
          </span>
          <span className="text-xs text-isro-satellite-gray font-inter ml-2">UTC</span>
        </div>
      </div>

      {/* Telemetry Indicators */}
      <div className="flex items-center gap-4">
        {indicators.map((indicator, index) => {
          const Icon = indicator.icon
          return (
            <motion.div
              key={indicator.label}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`telemetry-indicator ${getStatusColor(indicator.status)}`}
            >
              <Icon className="w-4 h-4" />
              <span className="font-mono text-xs font-medium">{indicator.label}</span>
              <motion.span
                key={indicator.value}
                initial={{ scale: 1.2 }}
                animate={{ scale: 1 }}
                className="font-mono text-xs font-bold"
              >
                {indicator.value}
              </motion.span>
            </motion.div>
          )
        })}
      </div>

      {/* System Status */}
      <div className="flex items-center gap-3">
        <div className="flex flex-col items-end">
          <span className="text-xs font-orbitron text-isro-satellite-gray">SYSTEM</span>
          <motion.span
            animate={{ opacity: [1, 0.7, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="text-sm font-orbitron font-bold text-isro-aurora-green"
          >
            OPERATIONAL
          </motion.span>
        </div>
        <div className="relative w-8 h-8">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 border-2 border-t-isro-neon-blue border-r-isro-cosmic-purple border-b-transparent border-l-transparent rounded-full"
          />
          <div className="absolute inset-2 bg-gradient-to-br from-isro-neon-blue/20 to-isro-cosmic-purple/20 rounded-full" />
        </div>
      </div>
    </motion.div>
  )
}
