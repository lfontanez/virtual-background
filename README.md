<div align="center">

```
    ╭─────────────────────────────────────────╮
    │                                         │
    │      🎭 VIRTUAL BACKGROUND STUDIO       │
    │                                         │
    │         Real-time Camera Effects        │
    │         with React & MediaPipe          │
    │                                         │
    │  ✨ Blur • 🎨 Replace • 📹 Mirror ✨    │
    │                                         │
    ╰─────────────────────────────────────────╯
```

# 🎭 Virtual Background Studio

> **Transform your video calls with AI-powered real-time background effects**

A modern React application that brings professional virtual background capabilities to your browser using advanced MediaPipe SelfieSegmentation technology. Experience seamless real-time background blur and replacement with zero setup required!

[![React](https://img.shields.io/badge/React-19.2.0-61DAFB?style=flat-square&logo=react)](https://reactjs.org/)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-SelfieSegmentation-FF6B6B?style=flat-square&logo=google)](https://mediapipe.dev/)
[![Canvas API](https://img.shields.io/badge/Canvas%20API-2D%20Graphics-FFA500?style=flat-square&logo=html5)](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat-square&logo=javascript)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](https://opensource.org/licenses/MIT)

## ✨ Key Features

- 🚀 **Real-time Processing** - Instant background segmentation with minimal latency
- 🔄 **Live Toggle Controls** - Enable/disable blur and switch between view modes
- 🪞 **Mirror View Mode** - Toggle between normal and mirrored camera view
- 🎨 **Background Blur** - Professional bokeh effect for privacy and focus
- 📱 **Responsive Design** - Works seamlessly across desktop and mobile devices
- 🎯 **AI-Powered Segmentation** - Advanced MediaPipe person detection
- ⚡ **Zero Configuration** - No downloads, plugins, or setup required
- 🔒 **Privacy First** - All processing happens locally in your browser
- 🎭 **Virtual Background Blur** - Adjustable intensity for professional look
- 👁️ **Real-time Face Detection** - 468 landmarks for precise tracking
- 🕶️ **Multiple Filter Types** - Glasses, Beauty, and Fire effects
- 🎛️ **Customizable Filters** - Mix and match filters with adjustable options

## 🎨 Filters

### 🕶️ Glasses Filter
- **4 Styles Available**: classic, sunglasses, round, cat-eye
- **Realistic Rendering**: Positioned using facial landmarks for natural look
- **Dynamic Sizing**: Automatically adjusts to face proportions
- **Mirror Support**: Works seamlessly with mirror view mode

### 💄 Beauty Filter
- **Skin Smoothing**: Adjustable intensity from 0-100%
- **Smart Exclusions**: Preserves eyes, lips, and eyebrows naturally
- **Bilateral Filter**: Professional-grade smoothing algorithm
- **Real-time Processing**: Smooth performance without lag

### 🔥 Fire Filter
- **Particle System**: Physics-based flame simulation
- **Dynamic Effects**: Realistic fire behavior with gravity and cooling
- **Customizable Emission**: Adjustable particle rate and lifetime
- **Performance Optimized**: Object pooling for efficient memory usage

### 🎭 Filter Combinations
- **Mix & Match**: Combine multiple filters simultaneously
- **Independent Controls**: Adjust each filter without affecting others
- **Smart Rendering**: Optimized pipeline for multiple effects
- **Preset Options**: Save and load favorite filter combinations

## ⚡ Performance

- **Optimized Rendering**: 30-60 FPS on modern devices
- **Object Pooling**: Efficient particle system memory management
- **Canvas Pipeline**: Optimized 2D rendering for smooth performance
- **Adaptive Quality**: Automatically adjusts based on device capabilities
- **Efficient Landmarks**: 468-point face mesh with minimal overhead
- **Smart Caching**: Memoized face masks for beauty filter

## 🔧 Technical Details

- **MediaPipe Face Mesh**: 468 precise facial landmarks for accurate tracking
- **Canvas 2D API**: High-performance graphics rendering
- **Modular Architecture**: Clean filter system in `src/filters/` directory
- **LocalStorage Persistence**: Settings saved automatically
- **React Hooks**: Modern state management with useRef and useCallback
- **WebRTC**: Native camera access with getUserMedia
- **ES6+ Modules**: Modern JavaScript with import/export

## 🎥 Demo Experience

Upon launching the application, users will see:

1. **📹 Live Camera Feed** - Your webcam stream with optional background blur
2. **👤 Person Overlay** - Clear foreground mask with transparent background
3. **🎛️ Control Panel** - Easy-to-use buttons for toggling features
4. **🔄 Real-time Updates** - Instant response to control changes

**Controls:**
- **"Disable Blur / Enable Blur"** - Toggle background blur effect
- **"Normal View / Mirror View"** - Switch between mirrored and standard view

## 🛠️ Technologies Used

| Technology | Purpose | Version |
|------------|---------|---------|
| **React** | Frontend framework & component architecture | 19.2.0 |
| **MediaPipe SelfieSegmentation** | AI-powered person segmentation | ^0.1.1675465747 |
| **MediaPipe Face Mesh** | 468-point facial landmark detection | ^0.5.1675465747 |
| **Canvas API** | Real-time graphics rendering & image processing | Modern |
| **WebRTC** | Camera access & video streaming | Native |
| **CSS3** | Styling & responsive layout | Modern |
| **JavaScript ES6+** | Application logic & async operations | Modern |

## 🚀 Quick Start

### Prerequisites
- Node.js (v14.0.0 or later)
- npm or yarn
- Modern web browser with camera access

### Installation

1. **Clone or download the project**
   ```bash
   git clone <repository-url>
   cd virtual-background
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Start the development server**
   ```bash
   npm start
   # or
   yarn start
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000) and allow camera permissions

## 🎮 Usage Guide

### First Time Setup
1. **Grant Camera Permission** - Click "Allow" when prompted for camera access
2. **Position Yourself** - Ensure good lighting and center yourself in the frame
3. **Adjust View** - Use the mirror view toggle if you prefer seeing yourself as others would
4. **Enable/Disable Effects** - Click the blur button to toggle background blur

### Best Practices
- **🌟 Lighting** - Ensure good, even lighting for optimal segmentation
- **📐 Positioning** - Stand 3-6 feet from the camera for best results
- **🎯 Focus** - Keep movements smooth and avoid rapid motion
- **🔧 Performance** - Close other camera-intensive applications for better performance

## 🛠️ Development Scripts

```bash
# Start development server with hot reload
npm start

# Run tests in interactive watch mode
npm test

# Build for production
npm run build

# Eject from Create React App (one-way operation)
npm run eject
```

## 🌐 Browser Support

| Browser | Version | Camera Support | MediaPipe |
|---------|---------|----------------|-----------|
| **Chrome** | 88+ | ✅ Full | ✅ Supported |
| **Firefox** | 85+ | ✅ Full | ✅ Supported |
| **Safari** | 14+ | ✅ Full | ✅ Supported |
| **Edge** | 88+ | ✅ Full | ✅ Supported |

> **Note:** Camera access requires HTTPS in production. For development, localhost is treated as secure.

## 🤝 Contributing

We welcome contributions! Here's how you can help:

### Getting Started
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and test thoroughly
4. Commit your changes: `git commit -m 'Add amazing feature'`
5. Push to the branch: `git push origin feature/amazing-feature`
6. Open a Pull Request

### Development Guidelines
- Follow existing code style and patterns
- Add comments for complex logic
- Test your changes across different browsers
- Update documentation as needed

### Ideas for Enhancement
- 🎨 Background image replacement
- 🎭 Multiple blur intensity levels
- 📸 Screenshot/capture functionality
- 🎪 More filter effects (hats, mustaches, etc.)
- 💾 Background customization options
- 🎵 Audio-reactive filters
- 🌐 Cloud-based filter sharing
- 📊 Performance analytics dashboard

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **MediaPipe Team** - For the excellent SelfieSegmentation solution
- **React Team** - For the amazing development framework
- **Create React App** - For the excellent project bootstrapping

---

<div align="center">

**Built with ❤️ using React & MediaPipe**

[⭐ Star this repo](https://github.com) • [🐛 Report Bug](https://github.com) • [💡 Request Feature](https://github.com)

</div>
