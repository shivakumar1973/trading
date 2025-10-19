# Design Guidelines: Real-Time AI Trading Strategy Visualizer

## Design Approach

**Selected Approach:** Design System with TradingView/Bloomberg Terminal Reference

**Justification:** This is a utility-focused, information-dense trading application where performance, data clarity, and professional aesthetics are paramount. Drawing from industry-standard platforms like TradingView and modern fintech apps like Robinhood ensures familiarity while maintaining cutting-edge visual appeal.

**Key Design Principles:**
- Data-first hierarchy: Charts and metrics dominate the viewport
- Professional restraint: Clean, uncluttered interface with purposeful color usage
- Real-time clarity: Visual indicators that update seamlessly without distraction
- Dark-optimized: Primary dark theme with strategic accent highlights

---

## Core Design Elements

### A. Color Palette

**Dark Mode (Primary):**
- Background Primary: 220 15% 8% (deep charcoal)
- Background Secondary: 220 15% 12% (elevated surfaces - cards, panels)
- Background Tertiary: 220 15% 16% (hover states, borders)
- Text Primary: 0 0% 95% (high contrast white)
- Text Secondary: 220 10% 65% (muted labels, timestamps)
- Text Tertiary: 220 10% 45% (disabled, subtle metadata)

**Semantic Colors (Trading Specific):**
- Bullish/Buy: 145 70% 45% (vibrant green for uptrend signals)
- Bearish/Sell: 0 75% 55% (sharp red for downtrend signals)
- Neutral/Hold: 45 90% 60% (amber for caution)
- AI Prediction: 210 85% 60% (electric blue for ML confidence)
- Chart Grid: 220 15% 20% (subtle grid lines)

**Indicator Colors:**
- EMA 10: 180 65% 55% (cyan)
- EMA 34: 280 60% 60% (purple)
- RSI: 30 85% 55% (orange)
- MACD: 145 70% 50% (green variant)

### B. Typography

**Font Families:**
- Primary: 'Inter', system-ui, sans-serif (UI, labels, metrics)
- Monospace: 'JetBrains Mono', 'Courier New', monospace (prices, timestamps, ticker symbols)

**Type Scale:**
- Display: text-3xl font-bold (24px) - Dashboard title
- Headline: text-xl font-semibold (20px) - Section headers
- Body Large: text-base font-medium (16px) - Signal descriptions
- Body: text-sm (14px) - Chart labels, metadata
- Small: text-xs (12px) - Timestamps, secondary info
- Metric: text-2xl font-bold monospace (prices, confidence scores)

### C. Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, and 8 consistently
- Component padding: p-4, p-6
- Section gaps: gap-6, gap-8
- Card spacing: m-4
- Inline spacing: space-x-2, space-y-4

**Grid Structure:**
- Main Dashboard: 70% chart area / 30% signal feed sidebar (lg:grid-cols-3)
- Responsive: Stack vertically on mobile (grid-cols-1)
- Container: max-w-7xl mx-auto

### D. Component Library

**Navigation:**
- Top bar: Dark background (220 15% 10%), height h-16
- Logo + ticker selector (left) | Live status indicator (center) | User menu (right)
- Sticky positioning with subtle bottom border (220 15% 20%)

**Chart Container:**
- Full-width candlestick chart with Chart.js
- Dark background (220 15% 8%)
- Indicator overlays toggle buttons above chart (pill-shaped, ghost style)
- Timeframe selector (1m, 5m, 15m, 1h, 4h, 1D) as segmented control
- Hover tooltip shows OHLC + indicator values with glassmorphic backdrop

**Signal Feed Panel:**
- Right sidebar: Fixed height with overflow-y-auto
- Card-based signal items with colored left border (green/red/blue)
- Each signal shows: Type badge, timestamp, confidence bar, symbol
- Hover effect: Slight lift (shadow-lg) and background brighten
- Filter chips at top: All | EMA Cross | RSI | MACD | AI Predictions

**Metric Cards:**
- Grid of 3-4 cards below chart showing: Total Signals Today, Win Rate %, Avg Confidence, Model Status
- Dark background (220 15% 12%), rounded-lg, p-6
- Large metric value (text-3xl font-bold) with small label above
- Color-coded border-l-4 for quick scanning

**Alert Notifications:**
- Toast-style notifications (top-right corner)
- Slide-in animation (no distracting motion beyond entry/exit)
- Auto-dismiss after 5s with progress bar
- Color-coded background based on signal type

**Forms & Inputs:**
- Dark mode inputs: bg-(220 15% 14%), border (220 15% 25%)
- Focus: Blue outline (210 85% 60%)
- Dropdown selectors for symbol/timeframe with search functionality

### E. Chart Visualization Specifics

**Candlestick Styling:**
- Bullish candles: Fill 145 70% 45%, stroke 145 70% 55%
- Bearish candles: Fill 0 75% 50%, stroke 0 75% 60%
- Grid lines: Subtle (220 15% 18%), dashed
- Axis labels: Monospace font, text-xs, muted color

**Signal Markers:**
- EMA Crossover: Upward/downward triangle at crossover point
- RSI Threshold: Horizontal dashed line at 30/70 with zone shading
- AI Prediction: Vertical annotation bar with confidence gradient
- All markers use semi-transparent backgrounds (opacity 20%) with solid borders

### F. Responsive Behavior

**Desktop (lg+):**
- 3-column layout: Chart (col-span-2) + Signal Feed (col-span-1)
- Metric cards in 4-column grid

**Tablet (md):**
- 2-column layout: Chart full-width above, signal feed below
- Metric cards in 2-column grid

**Mobile:**
- Single column stack
- Chart height reduced (h-64 instead of h-96)
- Horizontal scroll for timeframe selector
- Collapsible signal feed with "Show Signals" button

---

## Images

**No Hero Image Required** - This is a data-focused dashboard, not a marketing page. The interface prioritizes real-time chart visualization and signal feeds immediately upon load.

**Icon Strategy:**
- Use Heroicons for UI controls (settings, menu, filter, refresh)
- Custom SVG for signal type badges (triangle for crossover, wave for RSI, bars for MACD)

---

## Accessibility & Polish

- Maintain WCAG AA contrast ratios (4.5:1 minimum)
- Keyboard navigation for chart controls and signal filtering
- Screen reader labels for all interactive chart elements
- Reduced motion: Disable chart animations when `prefers-reduced-motion` is set
- High-contrast mode toggle for extreme visibility needs

---

## Critical UX Patterns

**Real-Time Updates:**
- Pulse animation on new signal arrival (subtle glow on signal card)
- Live status badge in nav: "LIVE" with green dot (animated ping)
- WebSocket connection indicator: Shows latency and connection status

**Data Density Management:**
- Default view shows last 100 candles with zoom controls
- Pan/zoom via Chart.js controls
- Lazy load historical data on scroll/zoom out
- Signal feed pagination (load more on scroll)

**Professional Polish:**
- All transitions: 150ms ease-in-out (no longer)
- Hover states: Subtle brightness increase (+5% lightness)
- Loading skeletons for chart and signal feed during data fetch
- Error states: Toast notification with retry action, no jarring full-page errors