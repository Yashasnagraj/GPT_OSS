# 🎨 ISRO EO Vision Platform - Visual Wireframe

## 🖼️ Color Reference

```
┌─────────────────────────────────────────────────────────┐
│  ISRO Color Palette                                     │
├─────────────────────────────────────────────────────────┤
│  🟧 Saffron      #FF9933   Primary Accent               │
│  🔵 Neon Blue    #00D9FF   Interactive/Glow             │
│  🟣 Cosmic Purple #7B2CBF  Secondary Accent             │
│  🟢 Aurora Green  #06FFA5  Success/Active               │
│  ⚫ Deep Space    #000814  Background                   │
│  ⚪ White         #FFFFFF  Text                         │
│  🔘 Satellite Gray #8B949E Secondary Text               │
└─────────────────────────────────────────────────────────┘
```

---

## 📐 Main Layout

```
╔════════════════════════════════════════════════════════════════════╗
║  ⏰ 23:45:32 UTC   📊 CPU 45%  ⚡ GPU 72%  💾 LoRA Ready  📡 Active ║  ← Telemetry Bar
║                                                    [OPERATIONAL] 🔄  ║
╠════════╦═══════════════════════════════════════════════════════════╣
║        ║                                                            ║
║  🛰️    ║   🌟 Mission Control Dashboard                           ║
║ ISRO   ║   Earth Observation AI Platform                           ║
║        ║                                                            ║
║ ━━━━━  ║   ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   ║
║        ║   │ 27,000+  │ │ 96.26%   │ │Sentinel-2│ │Operational│   ║
║ 📊 Dash║   │  Images  │ │ Accuracy │ │ Active   │ │  Status   │   ║
║ 🎯 Class║  └──────────┘ └──────────┘ └──────────┘ └──────────┘   ║
║ 🗺️ Change║                                                         ║
║ 💬 Q&A ║   ┌─────────────────────┐  ┌─────────────────────┐      ║
║ 📁 Explore║ │  🎯 Classification  │  │  🗺️ Change Detection │     ║
║        ║   │  ─────────────────  │  │  ───────────────────  │     ║
║        ║   │  ResNet50 96.26%    │  │  Multi-temporal       │     ║
║ ━━━━━  ║   │  [Holographic Glow] │  │  [Holographic Glow]   │     ║
║        ║   │                     │  │                       │     ║
║ Status ║   │  🟢 READY           │  │  🟢 READY             │     ║
║ ✅ ━━━ ║   └─────────────────────┘  └─────────────────────┘      ║
║ ALL    ║                                                           ║
║SYSTEMS ║   ┌─────────────────────┐  ┌─────────────────────┐      ║
║  OK    ║   │  💬 EO Q&A          │  │  📁 Dataset Explorer │     ║
║        ║   │  ─────────────────  │  │  ───────────────────  │     ║
║        ║   │  Falcon-7B LoRA     │  │  27K+ Sentinel-2     │     ║
║        ║   │  [Holographic Glow] │  │  [Holographic Glow]   │     ║
║        ║   │                     │  │                       │     ║
║        ║   │  🟢 ACTIVE          │  │  🟢 READY             │     ║
║        ║   └─────────────────────┘  └─────────────────────┘      ║
║        ║                                                           ║
╚════════╩═══════════════════════════════════════════════════════════╝
  ↑ Sidebar (272px)           ↑ Main Content Area
    Glassmorphic                Scrollable, ml-72 margin
    Fixed Left
```

---

## 🎯 Classification Module

```
╔════════════════════════════════════════════════════════════════╗
║  🎯 Land Cover Classification                                  ║
║  EuroSAT-trained ResNet50 classifier with 96.26% accuracy      ║
╠════════════════════════════════════════════════════════════════╣
║                                                                ║
║  ┌──────────────────────────┐    ┌─────────────────────────┐ ║
║  │   📤 UPLOAD ZONE          │    │   📊 RESULTS            │ ║
║  │   ──────────────────      │    │   ────────────────      │ ║
║  │                           │    │                         │ ║
║  │   ╔═══════════════════╗   │    │  ✅ Forest              │ ║
║  │   ║                   ║   │    │  ━━━━━━━━━━━            │ ║
║  │   ║  [Image Preview]  ║   │    │  Confidence: 96.26%     │ ║
║  │   ║                   ║   │    │  ████████████░░░ 96%    │ ║
║  │   ║  [Hologram scan]  ║   │    │                         │ ║
║  │   ║                   ║   │    │   🍩 Donut Chart        │ ║
║  │   ╚═══════════════════╝   │    │   ┌──────────────┐      │ ║
║  │                           │    │   │ Forest 96.26%│      │ ║
║  │  [Remove] [Classify 🚀]   │    │   │ Other  3.74% │      │ ║
║  │                           │    │   └──────────────┘      │ ║
║  │  Model: ResNet50          │    │                         │ ║
║  │  Accuracy: 96.26%         │    │   Top 5 Predictions:    │ ║
║  │  Classes: 10              │    │   1. Forest    96.26%   │ ║
║  └──────────────────────────┘    │   2. Pasture    2.13%   │ ║
║                                   │   3. Annual     0.89%   │ ║
║                                   └─────────────────────────┘ ║
╚════════════════════════════════════════════════════════════════╝
```

---

## 🗺️ Change Detection Module

```
╔════════════════════════════════════════════════════════════════╗
║  🗺️ Change Detection                                           ║
║  Multi-temporal analysis for landscape transformation          ║
╠════════════════════════════════════════════════════════════════╣
║                                                                ║
║  ┌──────────────────┐        ┌──────────────────┐            ║
║  │ 📅 Before Image  │        │ 📅 After Image   │            ║
║  │ 2020-03-15       │        │ 2024-03-15       │            ║
║  │                  │        │                  │            ║
║  │  [Upload Zone]   │        │  [Upload Zone]   │            ║
║  └──────────────────┘        └──────────────────┘            ║
║                                                                ║
║            [ 🔍 Detect Changes 🚀 ]                           ║
║                                                                ║
║  ┌──────────────────────────────────────────────────────────┐ ║
║  │  📊 Visual Comparison                        [👁️ Toggle] │ ║
║  │  ──────────────────────────────────────────────────────  │ ║
║  │                                                          │ ║
║  │  ┌─────────────────────────┬──────────────────────────┐ │ ║
║  │  │  [Before]               │  [After]                 │ │ ║
║  │  │                         │  [Red overlay = change]  │ │ ║
║  │  │                       ◄═╪═► Slider                 │ │ ║
║  │  └─────────────────────────┴──────────────────────────┘ │ ║
║  └──────────────────────────────────────────────────────────┘ ║
║                                                                ║
║  ┌─────────────┐  ┌─────────────┐  ┌──────────────────────┐ ║
║  │ 🟧 23.7%    │  │ 🔵 125.4K   │  │ 🟢 3 Changes         │ ║
║  │ Total Change│  │ Changed Area│  │ Detected             │ ║
║  └─────────────┘  └─────────────┘  └──────────────────────┘ ║
║                                                                ║
║  ℹ️ Detected Changes:                                         ║
║  ┌──────────────────────────────────────────────────────────┐ ║
║  │ 🔴 Deforestation        45.2 ha    [HIGH]               │ ║
║  │ 🟡 Urban Expansion      18.3 ha    [MEDIUM]             │ ║
║  │ 🟢 Water Level Change   12.1 ha    [LOW]                │ ║
║  └──────────────────────────────────────────────────────────┘ ║
╚════════════════════════════════════════════════════════════════╝
```

---

## 💬 EO Q&A Module

```
╔════════════════════════════════════════════════════════════════╗
║  💬 EO Q&A Assistant                                           ║
║  Falcon-7B LoRA fine-tuned for Earth Observation expertise     ║
╠════════════════════════════════════════════════════════════════╣
║                                                                ║
║  ┌────────────────────────────────────────────────────────┐   ║
║  │ ✨ LoRA Model Active  │  Falcon-7B optimized  │ 🟢 OP  │   ║
║  └────────────────────────────────────────────────────────┘   ║
║                                                                ║
║  ┌────────────────────────────────────────────────────────┐   ║
║  │                                                        │   ║
║  │   🤖  [Assistant Message Bubble]                      │   ║
║  │       "NDVI is calculated as (NIR-Red)/(NIR+Red)...   │   ║
║  │       Ranges from -1 to +1..."                        │   ║
║  │                                                        │   ║
║  │                      [User Message Bubble]  👤        │   ║
║  │                      "What is NDVI?"                  │   ║
║  │                                                        │   ║
║  │   🤖  [Assistant typing...]                           │   ║
║  │       ● ● ●                                           │   ║
║  │                                                        │   ║
║  └────────────────────────────────────────────────────────┘   ║
║                                                                ║
║  ┌────────────────────────────────────────────────────────┐   ║
║  │ [Type your question about EO...]            [Send 🚀] │   ║
║  └────────────────────────────────────────────────────────┘   ║
║  Powered by Falcon-7B with LoRA fine-tuning on EO domain      ║
╚════════════════════════════════════════════════════════════════╝

Initial State (Empty Chat):
┌────────────────────────────────────────────────────────────────┐
│                                                                │
│                          🤖                                    │
│                   Mission Control Q&A                          │
│                                                                │
│      Ask about Earth Observation, Sentinel-2, or remote       │
│                  sensing concepts                              │
│                                                                │
│  ┌──────────────────────┐  ┌──────────────────────┐          │
│  │ What is NDVI?        │  │ Explain red edge     │          │
│  └──────────────────────┘  └──────────────────────┘          │
│  ┌──────────────────────┐  ┌──────────────────────┐          │
│  │ How does water appear│  │ Key bands for        │          │
│  │ in Sentinel-2?       │  │ classification?      │          │
│  └──────────────────────┘  └──────────────────────┘          │
└────────────────────────────────────────────────────────────────┘
```

---

## 📁 Dataset Explorer

```
╔════════════════════════════════════════════════════════════════╗
║  📁 Dataset Explorer                                           ║
║  Browse 27,000+ Sentinel-2 images from EuroSAT dataset         ║
╠════════════════════════════════════════════════════════════════╣
║                                                                ║
║  ┌──────────────────────────────────────────────────────────┐ ║
║  │ 🔍 [Search...]                         [Grid] [List] 👁️ │ ║
║  │                                                          │ ║
║  │ 🔽 All | AnnualCrop | Forest | Highway | Industrial ... │ ║
║  │                                                          │ ║
║  │ Showing 48 of 27,000 images    🔵 10m  🟣 RGB           │ ║
║  └──────────────────────────────────────────────────────────┘ ║
║                                                                ║
║  ┌───────┐ ┌───────┐ ┌───────┐ ┌───────┐ ┌───────┐ ┌───────┐║
║  │[Image]│ │[Image]│ │[Image]│ │[Image]│ │[Image]│ │[Image]│║
║  │Forest │ │Annual │ │Highway│ │River  │ │Indust.│ │Reside.│║
║  │[Glow] │ │[Glow] │ │[Glow] │ │[Glow] │ │[Glow] │ │[Glow] │║
║  │📄 .jpg│ │📄 .jpg│ │📄 .jpg│ │📄 .jpg│ │📄 .jpg│ │📄 .jpg│║
║  │10m RGB│ │10m RGB│ │10m RGB│ │10m RGB│ │10m RGB│ │10m RGB│║
║  └───────┘ └───────┘ └───────┘ └───────┘ └───────┘ └───────┘║
║                                                                ║
║  ┌───────┐ ┌───────┐ ┌───────┐ ┌───────┐ ┌───────┐ ┌───────┐║
║  │[Image]│ │[Image]│ │[Image]│ │[Image]│ │[Image]│ │[Image]│║
║  └───────┘ └───────┘ └───────┘ └───────┘ └───────┘ └───────┘║
║  ...                                                           ║
╚════════════════════════════════════════════════════════════════╝

Image Detail Modal (on click):
┌────────────────────────────────────────────────────────────────┐
│  ╔══════════════════╗   📊 Forest                             │
│  ║                  ║   eurosat_00123.jpg                      │
│  ║  [Image Preview] ║                                          │
│  ║                  ║   Specifications:                        │
│  ║  [Download 💾]   ║   Resolution: 10m                        │
│  ╚══════════════════╝   Bands: RGB                             │
│                                                                │
│                         Location: 48.1234°, 11.5678°          │
│                         Date: 2024-03-15                       │
│                                                                │
│                         Classification: Forest ✅ VERIFIED     │
│                                                                │
│                         [ Close 🚀 ]                           │
└────────────────────────────────────────────────────────────────┘
```

---

## ✨ Visual Effects Summary

### Glassmorphism
```
┌─────────────────────────┐
│ ░░░░░░░░░░░░░░░░░░░░░░░ │  Semi-transparent white (5%)
│ ░   Content Here    ░░  │  Backdrop blur (12px)
│ ░░░░░░░░░░░░░░░░░░░░░░░ │  Subtle white border (10% opacity)
└─────────────────────────┘
```

### Holographic Glow
```
┌─────────────────────────┐
│                         │
│    [Content]            │  Normal state
│                         │
└─────────────────────────┘

    ↓ On Hover ↓

   ╔═════════════════════╗
  ║░                     ░║  Neon blue border (50%)
  ║░   [Content]         ░║  Outer glow (30px blur)
  ║░                     ░║  Scale 1.02
   ╚═════════════════════╝
      ◀─── Glow ───▶
```

### Scan Line Animation
```
Frame 1:        Frame 2:        Frame 3:
┌───────┐       ┌───────┐       ┌───────┐
│───────│       │       │       │       │
│       │       │───────│       │       │
│       │   →   │       │   →   │───────│
└───────┘       └───────┘       └───────┘
  (Top)         (Middle)        (Bottom)
```

### Progress/Loading
```
Normal Bar:
████████████░░░░ 75%

Animated (Pulse):
████████████░░░░ 75%  ← Normal
██████████▓▓░░░░ 75%  ← Pulse dim
████████████░░░░ 75%  ← Pulse bright
```

---

## 🎨 Design Tokens

```css
/* Spacing */
--space-xs: 0.25rem    /* 4px */
--space-sm: 0.5rem     /* 8px */
--space-md: 1rem       /* 16px */
--space-lg: 1.5rem     /* 24px */
--space-xl: 2rem       /* 32px */

/* Border Radius */
--radius-sm: 0.5rem    /* 8px */
--radius-md: 0.75rem   /* 12px */
--radius-lg: 1rem      /* 16px */
--radius-xl: 1.5rem    /* 24px */
--radius-full: 9999px  /* Pill shape */

/* Shadows */
--shadow-sm: 0 0 15px rgba(0,217,255,0.2)
--shadow-md: 0 0 30px rgba(0,217,255,0.3)
--shadow-lg: 0 0 40px rgba(0,217,255,0.5)
--shadow-glow: 0 0 60px rgba(123,44,191,0.4)

/* Transitions */
--transition-fast: 150ms ease
--transition-base: 300ms ease
--transition-slow: 500ms ease
```

---

## 🚀 Interactive Elements

### Button States
```
[Normal]          [Hover]           [Active]
┌─────────┐      ╔═════════╗       ┌────────┐
│ Button  │  →   ║ Button  ║   →   │ Button │
└─────────┘      ╚═════════╝       └────────┘
                 + Glow             Scale 0.95
                 Scale 1.05
```

### Toggle Switch (Control Panel Style)
```
OFF:              ON:
┌──────────┐     ┌──────────┐
│ ○        │     │        ● │
└──────────┘     └──────────┘
  Gray             Neon Blue
```

### Navigation Active Indicator
```
Inactive:         Active:
────────────     ════════════║
  Menu Item      ║ Menu Item ║
────────────     ════════════║
                     ↑
                  Sliding line
                  (Neon blue)
```

---

## 📐 Grid System

```
Desktop (1280px+):
┌─────┬─────┬─────┬─────┬─────┬─────┐
│  1  │  2  │  3  │  4  │  5  │  6  │
└─────┴─────┴─────┴─────┴─────┴─────┘

Tablet (768-1279px):
┌───────────┬───────────┬───────────┐
│     1     │     2     │     3     │
└───────────┴───────────┴───────────┘

Mobile (<768px):
┌───────────────────────────────────┐
│               1                   │
├───────────────────────────────────┤
│               2                   │
└───────────────────────────────────┘
```

---

## 🌟 Final Visual Summary

**Overall Aesthetic:**
```
╔═══════════════════════════════════════════════════════╗
║  🌌 Deep Space Background (Gradient: #000814→#003566) ║
║  ✨ Animated Starfield (200 glowing particles)        ║
║  💎 Glassmorphic Panels (Frosted glass effect)        ║
║  🔆 Neon Accents (Blue/Purple glow on interaction)    ║
║  🎯 ISRO Branding (Saffron/White/Deep Blue scheme)    ║
║  🚀 Mission Control Feel (Telemetry, status, control) ║
╚═══════════════════════════════════════════════════════╝
```

**Key Visual Principles:**
1. **Depth**: Layered UI with background, panels, content
2. **Motion**: Smooth transitions, subtle animations
3. **Glow**: Neon highlights on interactive elements
4. **Clarity**: High contrast text, organized layouts
5. **Futurism**: Space-age design language

---

**This wireframe creates a *spacecraft mission control* experience** 🛰️✨
*Perfect for impressing ISRO judges with next-gen space-tech UI*
