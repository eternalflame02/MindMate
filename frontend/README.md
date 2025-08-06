# MindMate Frontend

A React-based frontend for MindMate - a mental health chatbot designed for students aged 15-20. The interface features zen aesthetics with plant-themed elements and glassmorphism design.

## Features

- 🌱 **Plant-themed Design**: Calming zen aesthetics with botanical elements
- 💬 **Real-time Chat Interface**: Smooth messaging experience with glassmorphism effects
- 🎭 **Emotion Detection**: Visual emotion display with plant-themed animations
- 📱 **Responsive Design**: Mobile-first approach with adaptive layouts
- ✨ **Smooth Animations**: Gentle transitions and floating elements
- 🔧 **TypeScript Support**: Type-safe development experience

## Design Elements

### Color Palette

- Pearl white background with subtle green undertones
- Accent colors: `#90c695` (accent green) and `#b8d4ba` (light green)
- Glass effects with backdrop blur and subtle borders

### Components

- **ChatInterface**: Main chat container with glassmorphism styling
- **MessageBubble**: Individual message components with different styles for user/bot
- **EmotionDisplay**: Floating emotion indicator with plant-themed icons
- **GlassButton**: Reusable button component with glass effect
- **BackgroundElements**: Animated botanical decorations and particles

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Install dependencies**:

   ```bash
   npm install
   ```

2. **Start the development server**:

   ```bash
   npm start
   ```

3. **Open your browser** to `http://localhost:3000`

### Available Scripts

- `npm start` - Runs the app in development mode
- `npm test` - Launches the test runner
- `npm run build` - Builds the app for production
- `npm run eject` - Ejects from Create React App (use with caution)

## Project Structure

```
src/
├── components/
│   ├── ChatInterface/          # Main chat component
│   ├── MessageBubble/          # Individual message display
│   ├── EmotionDisplay/         # Emotion visualization
│   ├── BackgroundElements/     # Animated background
│   └── GlassButton/           # Reusable button component
├── styles/                    # Global CSS styles
├── utils/                     # API utilities and helpers
├── hooks/                     # Custom React hooks
├── App.tsx                    # Main application component
└── index.tsx                  # Application entry point
```

## API Integration

The frontend is prepared for integration with a FastAPI backend. Key API endpoints expected:

- `POST /chat` - Send message and receive bot response
- `POST /emotion/analyze` - Analyze emotion in text

### Example API Response Format

```json
{
  "message": "Bot response text",
  "emotion": "happy",
  "confidence": 0.85
}
```

## Customization

### Styling

- Modify CSS custom properties in `src/styles/index.css` for color scheme changes
- Glassmorphism effects can be adjusted via `--blur-amount` and transparency values
- Animation timings and easings are centralized in CSS variables

### Emotions

- Add new emotion types in `EmotionDisplay.tsx`
- Customize plant-themed icons and descriptions
- Modify emotion detection confidence thresholds

### Background Elements

- Adjust particle count and animation duration in `BackgroundElements.tsx`
- Add new plant-themed SVG elements
- Customize gradient overlays and positioning

## Performance Considerations

- Animations use `will-change` property for GPU acceleration
- Backdrop filters are optimized for modern browsers
- Responsive design reduces animation complexity on mobile
- Supports `prefers-reduced-motion` for accessibility

## Browser Support

- Modern browsers with backdrop-filter support
- Chrome 76+, Firefox 103+, Safari 14+
- Graceful degradation for older browsers

## Future Enhancements

- [ ] Voice input/output capabilities
- [ ] Dark mode support
- [ ] Offline functionality with service workers
- [ ] Advanced emotion visualization
- [ ] Chat history persistence
- [ ] Accessibility improvements (ARIA labels, keyboard navigation)

## Contributing

1. Follow the existing code structure and naming conventions
2. Maintain the zen aesthetic and plant theme
3. Ensure responsive design compatibility
4. Test glassmorphism effects across browsers
5. Update documentation for new features

## License

This project is part of the MindMate mental health support system.
