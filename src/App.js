import { useEffect, useRef, useState, useCallback } from "react";
import { SelfieSegmentation } from "@mediapipe/selfie_segmentation";
import { FaceMesh } from "@mediapipe/face_mesh";
import { renderGlasses, GLASSES_STYLES } from "./filters/GlassesRenderer";
import { applySkinSmoothing } from "./filters/BeautyFilter";
import { ParticleSystem } from "./filters/ParticleSystem";
import "./App.css";
import TabNavigation from "./components/TabNavigation";
import ToggleSwitch from "./components/ToggleSwitch";
import EnhancedSlider from "./components/EnhancedSlider";
import SettingCard from "./components/SettingCard";
import FilterPreview from "./components/FilterPreview";

// Custom hook for localStorage persistence
function useLocalStorage(key, defaultValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved !== null ? JSON.parse(saved) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error saving ${key} to localStorage:`, error);
    }
  }, [key, value]);

  return [value, setValue];
}

function App() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const contextRef = useRef(null);
  const selfieRef = useRef(null);
  const faceMeshRef = useRef(null);
  const frameLoopRef = useRef(null);
  const faceLandmarksRef = useRef(null); // Store latest landmarks for immediate access
  const onResultsRef = useRef(null); // Store latest onResults callback
  const frameCountRef = useRef(0); // For frame counting
  const fpsRef = useRef(0); // FPS counter

  // Persistent settings using localStorage
  const [blurEnabled, setBlurEnabled] = useLocalStorage("blurEnabled", true);
  const [mirrorView, setMirrorView] = useLocalStorage("mirrorView", true);
  const [blurIntensity, setBlurIntensity] = useLocalStorage("blurIntensity", 20);
  const [selectedFilter, setSelectedFilter] = useLocalStorage("selectedFilter", "none");
  const [showFaceMesh, setShowFaceMesh] = useLocalStorage("showFaceMesh", false);
  const [showFaceBox, setShowFaceBox] = useLocalStorage("showFaceBox", false);
  const [meshColor, setMeshColor] = useLocalStorage("meshColor", "#00ff00");
  const [boxColor, setBoxColor] = useLocalStorage("boxColor", "#ff0000");

  // New state for filters
  const [glassesStyle, setGlassesStyle] = useLocalStorage("glassesStyle", "classic");
  const [beautyIntensity, setBeautyIntensity] = useLocalStorage("beautyIntensity", 50);
  const [showFPS, setShowFPS] = useLocalStorage("showFPS", false);

  // Particle system ref
  const particleSystemRef = useRef(null);

  // Non-persistent state
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const [faceLandmarks, setFaceLandmarks] = useState(null);
  const [fps, setFps] = useState(0);
  const [activeTab, setActiveTab] = useLocalStorage("activeTab", "filters");

  // Update CSS variable when blur intensity changes
  useEffect(() => {
    document.documentElement.style.setProperty('--blur-intensity', `${blurIntensity}px`);
  }, [blurIntensity]);

  useEffect(() => {
    const ctx = canvasRef.current.getContext("2d");
    contextRef.current = ctx;
    const videoEl = videoRef.current;

    /** Initialize MediaPipe SelfieSegmentation */
    selfieRef.current = new SelfieSegmentation({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/${file}`,
    });

    selfieRef.current.setOptions({
      modelSelection: 1,
      selfieMode: true,
    });

    /** Initialize MediaPipe FaceMesh */
    faceMeshRef.current = new FaceMesh({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
    });

    faceMeshRef.current.setOptions({
      maxNumFaces: 1,
      refineLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    faceMeshRef.current.onResults(onFaceMeshResults);

    // Wrapper to always use latest onResults callback
    selfieRef.current.onResults((results) => {
      if (onResultsRef.current) {
        onResultsRef.current(results);
      }
    });

    /** Loop frames -> MediaPipe */
    const sendToMP = async () => {
      if (
        videoEl &&
        videoEl.videoWidth > 0 &&
        videoEl.videoHeight > 0
      ) {
        try {
          // Send to SelfieSegmentation
          if (selfieRef.current) {
            await selfieRef.current.send({ image: videoEl });
          }
          // Send to FaceMesh
          if (faceMeshRef.current) {
            await faceMeshRef.current.send({ image: videoEl });
          }
        } catch (err) {
          // stop if model closed or wasm deleted
          if (/deleted object/i.test(err.message)) return;
          console.error(err);
        }
      }
      frameLoopRef.current = requestAnimationFrame(sendToMP);
    };

    /** Start webcam once */
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1920 },
            height: { ideal: 1080 },
            facingMode: "user",
          },
        });
        const videoEl = videoRef.current;
        videoEl.srcObject = stream;
        await videoEl.play();

        canvasRef.current.width = videoEl.videoWidth;
        canvasRef.current.height = videoEl.videoHeight;

        requestAnimationFrame(sendToMP);
      } catch (e) {
        console.error("Camera init error:", e);
      }
    };

    startCamera();

    // Initialize particle system
    particleSystemRef.current = new ParticleSystem({ x: 0, y: 0 });

    const handleResize = () => {
      const v = videoRef.current;
      if (v && v.videoWidth && v.videoHeight) {
        canvasRef.current.width = v.videoWidth;
        canvasRef.current.height = v.videoHeight;
      }
    };
    window.addEventListener("resize", handleResize);

    /** Cleanup (component unmount) */
    return () => {
      window.removeEventListener("resize", handleResize);
      if (frameLoopRef.current) cancelAnimationFrame(frameLoopRef.current);
      if (selfieRef.current) selfieRef.current.close();
      if (faceMeshRef.current) faceMeshRef.current.close();
      selfieRef.current = null;
      faceMeshRef.current = null;
      if (particleSystemRef.current) {
        particleSystemRef.current = null;
      }
      if (videoEl) {
        const tracks = videoEl.srcObject?.getTracks();
        tracks?.forEach((t) => t.stop());
      }
    };
  }, []); // 👈 initialize only once!

  const onFaceMeshResults = useCallback((results) => {
    if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
      const landmarks = results.multiFaceLandmarks[0];
      faceLandmarksRef.current = landmarks; // Store in ref for immediate access
      setFaceDetected(true);
      setFaceLandmarks(landmarks); // Also update state for UI
    } else {
      faceLandmarksRef.current = null;
      setFaceDetected(false);
      setFaceLandmarks(null);
    }
  }, []);

  const applyFilters = useCallback((ctx, canvas, landmarks, shouldMirror) => {
    if (!landmarks) return;

    ctx.save();

    // Helper function to get mirrored x coordinate if needed
    const getX = (landmark) => {
      const x = landmark.x * canvas.width;
      return shouldMirror ? canvas.width - x : x;
    };
    const getY = (landmark) => landmark.y * canvas.height;

    // PERFORMANCE: Throttle beauty filter to every 3rd frame for heavy operations
    const frameCount = frameCountRef.current++;
    const applyBeauty = (selectedFilter === "beauty" || selectedFilter === "fire") && 
                       (frameCount % 3 === 0 || beautyIntensity > 50);
    
    if (applyBeauty) {
      applySkinSmoothing(ctx, canvas, landmarks, beautyIntensity / 100);
    }

    // Apply glasses filter (lighter operation, can run every frame)
    if (selectedFilter === "glasses" || selectedFilter === "beauty" || selectedFilter === "fire") {
      renderGlasses(ctx, landmarks, glassesStyle, canvas, shouldMirror);
    }

    // Apply fire filter with particle system
    if (selectedFilter === "fire") {
      if (particleSystemRef.current) {
        // Update particle system from landmarks (mouth)
        const mouth = landmarks[13]; // Approximate mouth center
        if (mouth) {
          particleSystemRef.current.emissionPoint = {
            x: getX(mouth),
            y: getY(mouth)
          };
        }
        particleSystemRef.current.update(1/30); // Assuming 30fps
        particleSystemRef.current.render(ctx);
      }
    }

    // Draw face mesh
    if (showFaceMesh) {
      ctx.save();
      ctx.fillStyle = meshColor;
      for (const landmark of landmarks) {
        const x = getX(landmark);
        const y = getY(landmark);
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.restore();
    }

    // Draw face box
    if (showFaceBox) {
      let minX = getX(landmarks[0]);
      let minY = getY(landmarks[0]);
      let maxX = minX;
      let maxY = minY;

      for (const landmark of landmarks) {
        const x = getX(landmark);
        const y = getY(landmark);
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }

      ctx.save();
      ctx.strokeStyle = boxColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(minX, minY, maxX - minX, maxY - minY);
      ctx.restore();
    }

    ctx.restore();
  }, [selectedFilter, showFaceMesh, showFaceBox, meshColor, boxColor, glassesStyle, beautyIntensity]);

  const onResults = useCallback((results) => {
    const ctx = contextRef.current;
    const canvas = canvasRef.current;
    if (!ctx) return;

    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply mirror transform (inverted from video because we draw from mirrored source)
    if (!mirrorView) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    // Draw segmentation mask
    ctx.drawImage(results.segmentationMask, 0, 0, canvas.width, canvas.height);

    // Keep only the person (foreground)
    ctx.globalCompositeOperation = "source-in";
    ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);

    // Reset composite operation for overlays
    ctx.globalCompositeOperation = "source-over";

    // Apply filters on top - use ref for latest landmarks
    // Pass mirror state to match canvas transform
    const currentLandmarks = faceLandmarksRef.current;
    if (currentLandmarks) {
      // Update particle system emission point based on mouth for fire filter
      if (selectedFilter === "fire") {
        const mouth = currentLandmarks[13]; // Approximate mouth center
        if (mouth && particleSystemRef.current) {
          const x = mouth.x * canvas.width;
          const y = mouth.y * canvas.height;
          particleSystemRef.current.emissionPoint = {
            x: mirrorView ? canvas.width - x : x,
            y: y
          };
        }
      }
      applyFilters(ctx, canvas, currentLandmarks, mirrorView);
    }

    ctx.restore();
  }, [mirrorView, applyFilters, selectedFilter]);

  // Update ref whenever onResults changes
  useEffect(() => {
    onResultsRef.current = onResults;
  }, [onResults]);

  return (
    <div className="App">
      {/* Blurred webcam background */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`video-bg ${blurEnabled ? "blurred" : ""} ${
          mirrorView ? "mirror" : ""
        }`}
        style={blurEnabled ? { 
          filter: `blur(${blurIntensity}px)`,
          '--blur-intensity': `${blurIntensity}px`
        } : {}}
      />

      {/* Foreground person mask */}
      <canvas
        ref={canvasRef}
        className="person-canvas"
      />

      {/* Cog button */}
      <button className="cog-button" onClick={() => setSettingsOpen(true)}>
        ⚙️
      </button>

      {/* Settings panel overlay */}
      {settingsOpen && (
        <div className="settings-overlay" onClick={() => setSettingsOpen(false)}>
          <div className="settings-panel" onClick={(e) => e.stopPropagation()}>
            <div className="settings-header">
              <h2>Advanced Settings</h2>
              <button className="close-button" onClick={() => setSettingsOpen(false)}>
                ×
              </button>
            </div>
            <div className="settings-content">
              <div className="setting-group">
                <h3>Background Blur</h3>
                <label>
                  <span>
                    <input
                      type="checkbox"
                      checked={blurEnabled}
                      onChange={(e) => setBlurEnabled(e.target.checked)}
                    />
                    Enable Blur
                  </span>
                </label>
                <label>
                  <span>Blur Intensity: {blurIntensity}px</span>
                  <input
                    type="range"
                    min="5"
                    max="50"
                    value={blurIntensity}
                    onChange={(e) => setBlurIntensity(parseInt(e.target.value))}
                  />
                </label>
              </div>
              <div className="setting-group">
                <h3>View Options</h3>
                <label>
                  <span>
                    <input
                      type="checkbox"
                      checked={mirrorView}
                      onChange={(e) => setMirrorView(e.target.checked)}
                    />
                    Mirror {mirrorView ? "ON" : "OFF"}
                  </span>
                </label>
              </div>
              <div className="setting-group">
                <h3>Face Filters</h3>
                <label>
                  <span>Filter Selection</span>
                  <select
                    value={selectedFilter}
                    onChange={(e) => setSelectedFilter(e.target.value)}
                  >
                    <option value="none">No Filter</option>
                    <option value="glasses">Glasses</option>
                    <option value="beauty">Beauty Filter</option>
                    <option value="fire">Fire Effect</option>
                    <option value="glasses-beauty">Glasses + Beauty</option>
                    <option value="fire-beauty">Fire + Beauty</option>
                  </select>
                </label>
                <div className="face-status">
                  <span>
                    Face Detection: {faceDetected ? "✓ Detected" : "✗ Not Found"}
                  </span>
                </div>
              </div>
              <div className="setting-group">
                <h3>Glasses Options</h3>
                {(selectedFilter === "glasses" || selectedFilter === "glasses-beauty") && (
                  <label>
                    <span>Glasses Style</span>
                    <select
                      value={glassesStyle}
                      onChange={(e) => setGlassesStyle(e.target.value)}
                    >
                      <option value="classic">Classic</option>
                      <option value="sunglasses">Sunglasses</option>
                      <option value="round">Round</option>
                      <option value="cat-eye">Cat-eye</option>
                    </select>
                  </label>
                )}
              </div>
              <div className="setting-group">
                <h3>Beauty Filter Options</h3>
                {(selectedFilter === "beauty" || selectedFilter === "glasses-beauty" || selectedFilter === "fire-beauty") && (
                  <label>
                    <span>Beauty Intensity: {beautyIntensity}%</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={beautyIntensity}
                      onChange={(e) => setBeautyIntensity(parseInt(e.target.value))}
                    />
                  </label>
                )}
              </div>
              <div className="setting-group">
                <h3>Face Mesh Visualization</h3>
                <label>
                  <span>
                    <input
                      type="checkbox"
                      checked={showFaceMesh}
                      onChange={(e) => setShowFaceMesh(e.target.checked)}
                    />
                    Show Face Mesh
                  </span>
                </label>
                <label>
                  <span>Mesh Color</span>
                  <input
                    type="color"
                    value={meshColor}
                    onChange={(e) => setMeshColor(e.target.value)}
                  />
                </label>
              </div>
              <div className="setting-group">
                <h3>Face Box</h3>
                <label>
                  <span>
                    <input
                      type="checkbox"
                      checked={showFaceBox}
                      onChange={(e) => setShowFaceBox(e.target.checked)}
                    />
                    Show Face Box
                  </span>
                </label>
                <label>
                  <span>Box Color</span>
                  <input
                    type="color"
                    value={boxColor}
                    onChange={(e) => setBoxColor(e.target.value)}
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
