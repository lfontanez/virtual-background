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
- 🎪 Fun filter effects
- 💾 Background customization options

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

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
