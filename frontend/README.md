# 🚀 ISRO EO Vision Platform - Frontend

A futuristic, ISRO-themed mission control dashboard for Earth Observation AI platform with holographic effects, glassmorphic UI, and space-mission aesthetics.

## ✨ Features

### 🎨 Design System
- **Space Mission Aesthetics**: Deep space gradients, aurora effects, holographic cards
- **ISRO Branding**: Saffron, neon blue, cosmic purple color palette
- **Glassmorphism**: Frosted glass panels with blur effects
- **Animated Starfield**: Dynamic background with floating stars
- **Neon Accents**: Glowing borders and hover effects

### 📊 Modules

#### 1. **Mission Control Dashboard**
- Overview cards with holographic animations
- Real-time system statistics
- Module quick-access with animated borders

#### 2. **Land Cover Classification**
- Drag & drop hologram upload panel
- ResNet50 classifier (96.26% accuracy)
- Interactive donut chart with class probabilities
- Real-time confidence gauge

#### 3. **Change Detection**
- Split-panel before/after comparison
- Interactive slider with change overlay
- Temporal analysis statistics
- Detected changes breakdown

#### 4. **EO Q&A Assistant**
- Mission control chat interface
- Falcon-7B LoRA integration
- Animated message bubbles
- Example questions for quick start

#### 5. **Dataset Explorer**
- Holographic grid gallery (27,000+ images)
- Advanced filtering (class, search)
- Grid/list view toggle
- Detailed image modal

### 🎯 UI Components

#### **Sidebar (Mission Panel)**
- Glassmorphic navigation
- Control panel switch animations
- ISRO logo with orbital ring
- System status footer

#### **Telemetry Bar**
- Mission timer (UTC)
- CPU/GPU/LoRA indicators
- Real-time telemetry readouts
- Operational status display

#### **Starfield Background**
- Canvas-based particle system
- Glowing stars with opacity variation
- Smooth animation loop

## 🛠️ Tech Stack

- **Framework**: React 18 + Vite
- **Routing**: React Router DOM v6
- **Styling**: TailwindCSS 3.4
- **Animations**: Framer Motion 11
- **Charts**: Recharts 2
- **Icons**: Lucide React
- **Fonts**: Orbitron (headings), Inter (body)

## 📦 Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will run on `http://localhost:3000`

## 🎨 Color Palette

```css
/* ISRO Theme Colors */
--isro-saffron: #FF9933        /* Primary accent */
--isro-neon-blue: #00D9FF      /* Interactive elements */
--isro-cosmic-purple: #7B2CBF  /* Secondary accent */
--isro-aurora-green: #06FFA5   /* Success/Active states */
--isro-deep-space: #000814     /* Background */
--isro-satellite-gray: #8B949E /* Text secondary */
```

## 🚀 Key Animations

### Hologram Effect
```jsx
<motion.div
  animate={{
    background: [
      'linear-gradient(0deg, rgba(0,217,255,0.3), transparent)',
      'linear-gradient(90deg, transparent, rgba(0,217,255,0.3))',
      // ... rotating gradient
    ]
  }}
  transition={{ duration: 2, repeat: Infinity }}
/>
```

### Glow Animation
```css
@keyframes glow {
  from { box-shadow: 0 0 20px rgba(0,217,255,0.5) }
  to { box-shadow: 0 0 40px rgba(0,217,255,0.8) }
}
```

## 📁 Project Structure

```
frontend/
├── public/
├── src/
│   ├── components/
│   │   ├── Sidebar.jsx          # Mission panel navigation
│   │   ├── TelemetryBar.jsx     # Top status bar
│   │   └── Starfield.jsx        # Animated background
│   ├── pages/
│   │   ├── Dashboard.jsx        # Main overview
│   │   ├── Classification.jsx   # Image classifier
│   │   ├── ChangeDetection.jsx  # Temporal analysis
│   │   ├── QA.jsx              # Chat interface
│   │   └── Explorer.jsx         # Dataset browser
│   ├── App.jsx                  # Root component
│   ├── main.jsx                 # Entry point
│   └── index.css                # Global styles
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## 🔌 Backend Integration

Update API endpoints in components:

```jsx
// Example: Classification.jsx
const response = await fetch('/api/classify', {
  method: 'POST',
  body: formData
})
```

Configure proxy in `vite.config.js`:
```js
server: {
  proxy: {
    '/api': 'http://localhost:7860'  // Gradio backend
  }
}
```

## 🎬 Production Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## 🌟 Customization

### Change Theme Colors
Edit `tailwind.config.js`:
```js
colors: {
  isro: {
    saffron: '#YOUR_COLOR',
    // ...
  }
}
```

### Modify Animations
Edit animation speeds in component files or `tailwind.config.js`:
```js
animation: {
  'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
}
```

## 📱 Responsive Design

- **Desktop**: Full dashboard experience (>1280px)
- **Tablet**: Optimized layouts (768px - 1280px)
- **Mobile**: Stacked components (<768px)

## 🐛 Troubleshooting

### Fonts not loading
Ensure Google Fonts are accessible:
```html
<link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
```

### Animations laggy
Reduce particle count in Starfield:
```js
const stars = Array.from({ length: 100 }, ...) // Reduce from 200
```

## 🎯 Demo Ready Checklist

- [x] Futuristic ISRO-themed design
- [x] Glassmorphic UI components
- [x] Animated starfield background
- [x] All 5 modules implemented
- [x] Responsive layouts
- [x] Smooth transitions & microinteractions
- [x] Mission control aesthetics
- [x] Presentation-ready on big screens

## 📄 License

Part of the ISRO EO Vision Platform project

---

**Built for ISRO Open Space Challenge** 🛰️✨
*Next-gen space-tech AI platform with cutting-edge UI*
