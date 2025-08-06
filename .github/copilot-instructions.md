## Frontend Development Prompt for Mental Health Chatbot - MindMate

### Project Overview

Create a React-based frontend for "MindMate" - a mental health chatbot for students aged 15-20. The interface should embody zen aesthetics with plant-themed elements and a calming, supportive atmosphere.

### Design Requirements

**Color Scheme & Theme:**

- Pearl white background with subtle green undertones
- Plant/nature-themed elements integrated subtly in the background
- Zen-inspired, polished, and calming visual design
- Light theme throughout

**UI Components:**

1. **Chat Interface:**

   - Transparent liquid glass effect for chat bubbles (glassmorphism style)
   - User messages: Right-aligned with slight green tint
   - Bot messages: Left-aligned with pearl white/transparent effect
   - Smooth, rounded corners with subtle backdrop blur
   - Shadow effects to enhance the glass appearance

2. **Buttons & Interactive Elements:**

   - Apply glassmorphism effect to all buttons
   - Subtle hover animations with gentle color transitions
   - Rounded, soft edges maintaining the zen aesthetic

3. **Background Elements:**

   - Subtle plant-themed decorative elements (leaves, vines, or abstract botanical shapes)
   - Calming background effects like gentle particle animations or soft geometric patterns
   - Ensure background elements don't interfere with chat readability

4. **Emotion Visualization:**
   - Plant-themed animated emoticons that change based on detected emotions
   - Examples: Blooming flowers for happiness, drooping leaves for sadness, growing vines for excitement
   - Integrate these organically in the background or as subtle chat accent elements
   - Display detected emotions after each user message submission

### Technical Specifications

**Frontend Framework:** React (latest stable version)

**Key Features:**

- Responsive design (mobile-first approach)
- Real-time chat interface with message history
- Emotion detection display after message submission
- Smooth animations and transitions
- Clean, minimalist layout

**API Integration:**

- Prepare for FastAPI backend integration (recommended over Flask for async support and automatic documentation)
- Structure for POST requests to emotion detection and chat response endpoints
- Handle loading states during API calls

**Components Structure:**

```
src/
├── components/
│   ├── ChatInterface/
│   ├── MessageBubble/
│   ├── EmotionDisplay/
│   ├── BackgroundElements/
│   └── GlassButton/
├── styles/
├── utils/
└── hooks/
```

### Styling Guidelines

**Glassmorphism Effects:**

- Use CSS backdrop-filter: blur() for glass effects
- Semi-transparent backgrounds with rgba values
- Subtle border highlights
- Box-shadow for depth

**Animation Requirements:**

- Gentle fade-in animations for new messages
- Smooth emotion icon transitions
- Subtle background particle movements
- Hover effects on interactive elements

**Typography:**

- Clean, readable fonts (consider Inter, Poppins, or similar)
- Proper contrast for accessibility
- Comfortable line spacing for easy reading

### Accessibility Considerations (Future-Ready)

- Structure semantic HTML for screen readers
- Proper ARIA labels
- Keyboard navigation support
- Color contrast compliance preparation

### Performance Considerations

- Optimize animations for smooth 60fps performance
- Lazy load background animations
- Efficient re-rendering for chat updates
- Responsive image optimization

### Integration Points

- API endpoints for emotion detection results
- Chat response handling
- Message history management
- Error handling for network issues

Create a modern, calming, and therapeutic user experience that helps students feel comfortable sharing their emotions while maintaining the plant-themed zen aesthetic throughout the interface.
