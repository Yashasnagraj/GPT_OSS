import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Bot, User, Sparkles, Loader2, AlertCircle, Satellite, Globe, Activity, Zap, Map, Target } from 'lucide-react'
import api from '../services/api'

const EXAMPLE_QUESTIONS = [
  "What is NDVI and how is it calculated?",
  "Explain the red edge in remote sensing",
  "How does water appear in Sentinel-2 imagery?",
  "What are the key bands for land cover classification?",
  "Tell me about Sentinel-2 satellite specifications",
  "How does change detection work?",
  "What is SAR and how is it used?",
  "Explain atmospheric correction in remote sensing",
]

export default function QA() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [typingProgress, setTypingProgress] = useState(0)
  const [loraStatus, setLoraStatus] = useState('ready') // 'ready', 'not_trained', 'training'
  const messagesEndRef = useRef(null)
  const typingIntervalRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Typing effect with realistic delays
  const simulateTyping = async (fullResponse) => {
    return new Promise((resolve) => {
      setIsTyping(true)
      setTypingProgress(0)

      // Simulate processing time (1-2.5 seconds)
      const processingDelay = 1000 + Math.random() * 1500

      setTimeout(() => {
        const totalChunks = 20 // Break response into chunks
        const chunkDelay = 1500 / totalChunks // Spread over 1.5 seconds

        let currentChunk = 0

        typingIntervalRef.current = setInterval(() => {
          currentChunk++
          setTypingProgress((currentChunk / totalChunks) * 100)

          if (currentChunk >= totalChunks) {
            clearInterval(typingIntervalRef.current)
            setIsTyping(false)
            setTypingProgress(100)
            resolve()
          }
        }, chunkDelay)
      }, processingDelay)
    })
  }

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: input.trim()
    }

    setMessages(prev => [...prev, userMessage])
    const question = input.trim()
    setInput('')
    setIsLoading(true)

    try {
      // Simulate typing effect before showing response
      await simulateTyping()

      const response = await api.answerQuestion(question)

      // Update LoRA status based on response
      if (response.status === 'not_trained') {
        setLoraStatus('not_trained')
      } else if (response.status === 'ready') {
        setLoraStatus('ready')
      }

      // Add slight delay before showing full response
      setTimeout(() => {
        const botMessage = {
          id: Date.now() + 1,
          role: 'assistant',
          content: response.answer
        }

        setMessages(prev => [...prev, botMessage])
      }, 300)

    } catch (error) {
      console.error('Q&A error:', error)

      const errorMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: `Error: ${error.message}. Please ensure the backend API is running.`
      }

      setMessages(prev => [...prev, errorMessage])
    } finally {
      setTimeout(() => {
        setIsLoading(false)
        setIsTyping(false)
      }, 500)
    }
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current)
      }
    }
  }, [])

  const handleExampleClick = (question) => {
    setInput(question)
  }

  return (
    <div className="p-8 h-[calc(100vh-8rem)] flex flex-col">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-orbitron font-bold text-white mb-2">
          EO Q&A Assistant
        </h1>
        <p className="text-isro-satellite-gray font-inter">
          Falcon-7B LoRA fine-tuned for Earth Observation domain expertise
        </p>
      </motion.div>

      {/* LoRA Status Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`
          mb-4 p-4 rounded-xl border flex items-center gap-3
          ${loraStatus === 'ready'
            ? 'bg-isro-aurora-green/10 border-isro-aurora-green/30'
            : loraStatus === 'training'
            ? 'bg-isro-neon-blue/10 border-isro-neon-blue/30'
            : 'bg-yellow-500/10 border-yellow-500/30'
          }
        `}
      >
        {loraStatus === 'ready' ? (
          <>
            <Sparkles className="w-5 h-5 text-isro-aurora-green" />
            <div className="flex-1">
              <p className="text-white font-inter font-semibold">LoRA Model Active</p>
              <p className="text-isro-satellite-gray text-sm">Falcon-7B optimized for EO queries</p>
            </div>
            <div className="px-3 py-1 rounded-full bg-isro-aurora-green/20 border border-isro-aurora-green/40">
              <span className="text-xs font-mono text-isro-aurora-green">OPERATIONAL</span>
            </div>
          </>
        ) : loraStatus === 'training' ? (
          <>
            <Loader2 className="w-5 h-5 text-isro-neon-blue animate-spin" />
            <div className="flex-1">
              <p className="text-white font-inter font-semibold">LoRA Training in Progress</p>
              <p className="text-isro-satellite-gray text-sm">Model will be available after fine-tuning completes</p>
            </div>
          </>
        ) : (
          <>
            <AlertCircle className="w-5 h-5 text-yellow-400" />
            <div className="flex-1">
              <p className="text-white font-inter font-semibold">LoRA Model Not Trained</p>
              <p className="text-isro-satellite-gray text-sm">Run LoRA fine-tuning to enable EO-specific responses</p>
            </div>
            <button className="px-4 py-2 rounded-full bg-isro-saffron text-white text-sm font-inter font-semibold hover:bg-isro-saffron/80 transition-colors">
              Train Model
            </button>
          </>
        )}
      </motion.div>

      {/* Chat Container */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
          {messages.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full flex flex-col items-center justify-center text-center p-8"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="p-6 rounded-2xl bg-gradient-to-br from-isro-neon-blue/10 to-isro-cosmic-purple/10 mb-6"
              >
                <Bot className="w-16 h-16 text-isro-neon-blue" />
              </motion.div>
              <h3 className="text-2xl font-orbitron font-bold text-white mb-2">
                Mission Control Q&A
              </h3>
              <p className="text-isro-satellite-gray mb-6 max-w-md">
                Ask questions about Earth Observation, Sentinel-2 data, land cover classification, or remote sensing concepts
              </p>

              {/* Floating Stats Cards */}
              <div className="grid grid-cols-3 gap-4 mb-8 max-w-3xl">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="glass-panel p-4 border border-isro-aurora-green/30 text-center"
                >
                  <Globe className="w-8 h-8 text-isro-aurora-green mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white font-orbitron">10+</p>
                  <p className="text-xs text-isro-satellite-gray">Knowledge Domains</p>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="glass-panel p-4 border border-isro-neon-blue/30 text-center"
                >
                  <Satellite className="w-8 h-8 text-isro-neon-blue mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white font-orbitron">5</p>
                  <p className="text-xs text-isro-satellite-gray">Satellite Missions</p>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="glass-panel p-4 border border-isro-cosmic-purple/30 text-center"
                >
                  <Activity className="w-8 h-8 text-isro-cosmic-purple mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white font-orbitron">Real-Time</p>
                  <p className="text-xs text-isro-satellite-gray">EO Intelligence</p>
                </motion.div>
              </div>

              {/* Example Questions */}
              <div className="grid md:grid-cols-2 gap-3 max-w-3xl">
                {EXAMPLE_QUESTIONS.map((question, idx) => (
                  <motion.button
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + idx * 0.08 }}
                    whileHover={{ scale: 1.03, boxShadow: '0 0 20px rgba(0, 217, 255, 0.3)' }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleExampleClick(question)}
                    className="glass-panel p-4 border border-white/10 hover:border-isro-neon-blue/50 text-left text-sm text-isro-satellite-gray hover:text-white transition-all duration-300 group relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-isro-neon-blue/0 via-isro-neon-blue/10 to-isro-neon-blue/0 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative flex items-start gap-3">
                      <Target className="w-4 h-4 mt-0.5 text-isro-neon-blue flex-shrink-0 opacity-50 group-hover:opacity-100 transition-opacity" />
                      <span>{question}</span>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : (
            <AnimatePresence mode="popLayout">
              {messages.map((message, idx) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`flex gap-4 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.role === 'assistant' && (
                    <motion.div
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-isro-neon-blue to-isro-cosmic-purple flex items-center justify-center"
                    >
                      <Bot className="w-6 h-6 text-white" />
                    </motion.div>
                  )}

                  <div className={`
                    max-w-[75%] p-5 rounded-2xl
                    ${message.role === 'user'
                      ? 'bg-gradient-to-br from-isro-neon-blue/20 to-isro-cosmic-purple/20 border border-isro-neon-blue/30'
                      : 'glass-panel border border-white/10'
                    }
                  `}>
                    {message.role === 'assistant' ? (
                      <div className="text-white font-inter leading-relaxed">
                        {/* Enhanced markdown-like rendering */}
                        {message.content.split('\n').map((line, idx) => {
                          // Headers
                          if (line.startsWith('**') && line.endsWith('**')) {
                            return (
                              <motion.h3
                                key={idx}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.02 }}
                                className="text-xl font-bold text-isro-neon-blue mt-4 mb-2 flex items-center gap-2"
                              >
                                <Satellite className="w-5 h-5" />
                                {line.replace(/\*\*/g, '')}
                              </motion.h3>
                            )
                          }
                          // Bold inline text
                          else if (line.includes('**')) {
                            const parts = line.split(/\*\*(.*?)\*\*/g)
                            return (
                              <motion.p
                                key={idx}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: idx * 0.01 }}
                                className="my-2"
                              >
                                {parts.map((part, i) =>
                                  i % 2 === 1 ? (
                                    <strong key={i} className="text-isro-aurora-green font-semibold">{part}</strong>
                                  ) : (
                                    <span key={i}>{part}</span>
                                  )
                                )}
                              </motion.p>
                            )
                          }
                          // List items
                          else if (line.match(/^[•✓→-]/)) {
                            return (
                              <motion.li
                                key={idx}
                                initial={{ opacity: 0, x: -5 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.01 }}
                                className="ml-4 my-1 text-isro-satellite-gray flex items-start gap-2"
                              >
                                <Zap className="w-3 h-3 mt-1 text-isro-neon-blue flex-shrink-0" />
                                <span>{line.replace(/^[•✓→-]\s*/, '')}</span>
                              </motion.li>
                            )
                          }
                          // Numbered lists
                          else if (line.match(/^\d+\./)) {
                            return (
                              <motion.div
                                key={idx}
                                initial={{ opacity: 0, x: -5 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.01 }}
                                className="ml-4 my-2 flex items-start gap-3"
                              >
                                <span className="text-isro-neon-blue font-mono font-bold">{line.match(/^\d+/)[0]}.</span>
                                <span className="text-isro-satellite-gray">{line.replace(/^\d+\.\s*/, '')}</span>
                              </motion.div>
                            )
                          }
                          // Tables (simple detection)
                          else if (line.includes('|')) {
                            return (
                              <motion.div
                                key={idx}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="my-1 font-mono text-sm text-isro-satellite-gray overflow-x-auto"
                              >
                                <code className="block">{line}</code>
                              </motion.div>
                            )
                          }
                          // Formulas (detect = or →)
                          else if (line.includes('Formula:') || line.includes(' = ') || line.includes('°')) {
                            return (
                              <motion.p
                                key={idx}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: idx * 0.01 }}
                                className="my-2 p-3 bg-isro-neon-blue/10 border border-isro-neon-blue/30 rounded-lg font-mono text-sm text-isro-aurora-green"
                              >
                                {line}
                              </motion.p>
                            )
                          }
                          // Regular paragraphs
                          else if (line.trim()) {
                            return (
                              <motion.p
                                key={idx}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: idx * 0.01 }}
                                className="my-2 text-gray-300"
                              >
                                {line}
                              </motion.p>
                            )
                          }
                          return null
                        })}
                      </div>
                    ) : (
                      <p className="text-white font-inter leading-relaxed whitespace-pre-line">
                        {message.content}
                      </p>
                    )}
                  </div>

                  {message.role === 'user' && (
                    <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-isro-saffron to-isro-saffron/70 flex items-center justify-center">
                      <User className="w-6 h-6 text-white" />
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          )}

          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-4"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-isro-neon-blue to-isro-cosmic-purple flex items-center justify-center"
              >
                <Bot className="w-6 h-6 text-white" />
              </motion.div>
              <div className="glass-panel border border-isro-neon-blue/30 p-4 rounded-2xl min-w-[300px]">
                <div className="flex items-center gap-3 mb-3">
                  <motion.div
                    animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.2, repeat: Infinity }}
                    className="w-2 h-2 bg-isro-neon-blue rounded-full"
                  />
                  <motion.div
                    animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: 0.3 }}
                    className="w-2 h-2 bg-isro-aurora-green rounded-full"
                  />
                  <motion.div
                    animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: 0.6 }}
                    className="w-2 h-2 bg-isro-cosmic-purple rounded-full"
                  />
                </div>

                {/* Status Messages */}
                <motion.div className="space-y-1 mb-3">
                  {typingProgress > 0 && (
                    <motion.p
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="text-xs text-isro-satellite-gray font-mono"
                    >
                      {typingProgress < 30 && "📡 Accessing Sentinel-2 database..."}
                      {typingProgress >= 30 && typingProgress < 60 && "🛰️ Processing EO telemetry..."}
                      {typingProgress >= 60 && typingProgress < 90 && "🧠 Analyzing spectral signatures..."}
                      {typingProgress >= 90 && "✅ Generating response..."}
                    </motion.p>
                  )}
                  {typingProgress === 0 && (
                    <motion.p
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="text-xs text-isro-neon-blue font-mono"
                    >
                      🔍 Initializing query processor...
                    </motion.p>
                  )}
                </motion.div>

                {/* Progress Bar */}
                {isTyping && (
                  <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-isro-neon-blue via-isro-aurora-green to-isro-cosmic-purple"
                      initial={{ width: '0%' }}
                      animate={{ width: `${typingProgress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                )}
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-4 border border-white/10"
        >
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about Earth Observation, Sentinel-2, or remote sensing..."
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-isro-satellite-gray focus:outline-none focus:border-isro-neon-blue/50 focus:ring-2 focus:ring-isro-neon-blue/20 font-inter transition-all"
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-isro-neon-blue to-isro-cosmic-purple text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:shadow-[0_0_30px_rgba(0,217,255,0.5)]"
            >
              <Send className="w-5 h-5" />
            </motion.button>
          </div>

          {/* Info Text */}
          <p className="text-xs text-isro-satellite-gray mt-3 font-inter">
            Powered by Falcon-7B with LoRA fine-tuning on EO domain knowledge
          </p>
        </motion.div>
      </div>
    </div>
  )
}
