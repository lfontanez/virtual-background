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
  const [backgroundMode, setBackgroundMode] = useLocalStorage("backgroundMode", "blur"); // "blur" | "replace"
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
  const [debugMode, setDebugMode] = useState(false); // Debug flag to test background without segmentation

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
    if (selectedFilter === "glasses") {
      renderGlasses(ctx, landmarks, glassesStyle, canvas, true);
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

    // Draw face mesh with feature highlighting
    if (showFaceMesh) {
      ctx.save();
      
      // Define feature landmark indices (in order to draw contours)
      const features = {
        leftEyebrow: [70, 63, 105, 66, 107, 55, 65, 52, 53, 46],
        rightEyebrow: [300, 293, 334, 296, 336, 285, 295, 282, 283, 276],
        lipsOuter: [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95, 61], // Close the loop
        leftEye: [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246, 33], // Close the loop
        rightEye: [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398, 362] // Close the loop
      };
      
      // Helper function to draw a contour line
      const drawContour = (indices, color, lineWidth = 1) => {
        if (indices.length < 2) return;
        
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        
        const firstPoint = landmarks[indices[0]];
        ctx.moveTo(getX(firstPoint), getY(firstPoint));
        
        for (let i = 1; i < indices.length; i++) {
          const point = landmarks[indices[i]];
          ctx.lineTo(getX(point), getY(point));
        }
        
        ctx.stroke();
      };
      
      // Draw contour lines for each feature
      drawContour(features.leftEyebrow, '#FFD700', 2);
      drawContour(features.rightEyebrow, '#FFD700', 2);
      drawContour(features.lipsOuter, '#FF1493', 2);
      drawContour(features.leftEye, '#00CED1', 2);
      drawContour(features.rightEye, '#00CED1', 2);
      
      // Create sets for fast lookup (for dot coloring)
      const featureSets = {
        leftEyebrow: new Set(features.leftEyebrow),
        rightEyebrow: new Set(features.rightEyebrow),
        lips: new Set(features.lipsOuter),
        leftEye: new Set(features.leftEye),
        rightEye: new Set(features.rightEye)
      };
      
      // Draw all landmarks with feature-specific colors
      landmarks.forEach((landmark, index) => {
        const x = getX(landmark);
        const y = getY(landmark);
        
        // Determine color based on feature
        let color = meshColor; // Default color
        if (featureSets.leftEyebrow.has(index) || featureSets.rightEyebrow.has(index)) {
          color = '#FFD700'; // Gold for eyebrows
        } else if (featureSets.lips.has(index)) {
          color = '#FF1493'; // Deep pink for lips
        } else if (featureSets.leftEye.has(index) || featureSets.rightEye.has(index)) {
          color = '#00CED1'; // Dark turquoise for eyes
        }
        
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, 2 * Math.PI);
        ctx.fill();
      });
      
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

    // Debug logging
    if (frameCountRef.current % 60 === 0) { // Log every 60 frames
      console.log('🎨 Rendering frame:', {
        backgroundMode,
        canvasSize: `${canvas.width}x${canvas.height}`
      });
    }

    // No background drawing needed - handled by CSS background

    // Draw segmentation mask (skip in debug mode)
    if (!debugMode) {
      console.log('🎭 Drawing segmentation mask');
      ctx.drawImage(results.segmentationMask, 0, 0, canvas.width, canvas.height);

      // Keep only the person (foreground)
      ctx.globalCompositeOperation = "source-in";
      ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);

      // Reset composite operation for overlays
      ctx.globalCompositeOperation = "source-over";
    } else {
      console.log('🐛 Debug mode: Skipping segmentation mask');
    }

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
      applyFilters(ctx, canvas, currentLandmarks, true);
    }

    ctx.restore();
  }, [mirrorView, applyFilters, selectedFilter, backgroundMode]);

  // Update ref whenever onResults changes
  useEffect(() => {
    onResultsRef.current = onResults;
  }, [onResults]);

  // Tabs configuration
  const tabs = [
    { id: "filters", label: "Filters", icon: "🎨" },
    { id: "effects", label: "Effects", icon: "✨" },
    { id: "display", label: "Display", icon: "👁️" },
    { id: "advanced", label: "Advanced", icon: "⚙️" }
  ];

  return (
    <div className="App">
      {/* Background container */}
      <div 
        className={`background-container ${backgroundMode === 'replace' ? 'has-custom-bg' : ''}`}
        style={backgroundMode === 'replace' ? {
          backgroundImage: `url('/background.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        } : {}}
      />
      
      {/* Blurred webcam background - hidden when using background replacement */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`video-bg ${backgroundMode === 'blur' && blurEnabled ? "blurred" : ""} ${
          mirrorView ? "mirror" : ""
        } ${backgroundMode === 'replace' ? 'hidden' : ''}`}
        style={backgroundMode === 'blur' && blurEnabled ? { 
          filter: `blur(${blurIntensity}px)`,
          '--blur-intensity': `${blurIntensity}px`
        } : {}}
      />

      {/* Foreground person mask */}
      <canvas
        ref={canvasRef}
        className={`person-canvas ${!mirrorView ? "mirror" : ""}`}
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
              <TabNavigation 
                tabs={tabs}
                activeTab={activeTab}
                onTabChange={setActiveTab}
              />

              {/* Filters Tab */}
              {activeTab === "filters" && (
                <>
                  <SettingCard title="Filter Selection" icon="🎭">
                    <label>
                      <span>Filter Type</span>
                      <select
                        value={selectedFilter}
                        onChange={(e) => setSelectedFilter(e.target.value)}
                      >
                        <option value="none">No Filter</option>
                        <option value="glasses">Glasses</option>
                        <option value="beauty">Beauty Filter</option>
                        <option value="fire">Fire Effect</option>
                      </select>
                    </label>
                    <div className="face-status">
                      <span>
                        Face Detection: {faceDetected ? "✓ Detected" : "✗ Not Found"}
                      </span>
                    </div>
                  </SettingCard>

                  <SettingCard title="Filter Previews" icon="🖼️" description="Click to select a filter">
                    <div className="filter-preview-grid">
                      <FilterPreview
                        filterType="none"
                        label="No Filter"
                        isActive={selectedFilter === "none"}
                        onClick={() => setSelectedFilter("none")}
                      />
                      <FilterPreview
                        filterType="glasses"
                        style="classic"
                        label="Classic"
                        isActive={selectedFilter === "glasses" && glassesStyle === "classic"}
                        onClick={() => { setSelectedFilter("glasses"); setGlassesStyle("classic"); }}
                      />
                      <FilterPreview
                        filterType="glasses"
                        style="sunglasses"
                        label="Sunglasses"
                        isActive={selectedFilter === "glasses" && glassesStyle === "sunglasses"}
                        onClick={() => { setSelectedFilter("glasses"); setGlassesStyle("sunglasses"); }}
                      />
                      <FilterPreview
                        filterType="glasses"
                        style="round"
                        label="Round"
                        isActive={selectedFilter === "glasses" && glassesStyle === "round"}
                        onClick={() => { setSelectedFilter("glasses"); setGlassesStyle("round"); }}
                      />
                      <FilterPreview
                        filterType="glasses"
                        style="cat-eye"
                        label="Cat-eye"
                        isActive={selectedFilter === "glasses" && glassesStyle === "cat-eye"}
                        onClick={() => { setSelectedFilter("glasses"); setGlassesStyle("cat-eye"); }}
                      />
                      <FilterPreview
                        filterType="glasses"
                        style="modern"
                        label="Modern"
                        isActive={selectedFilter === "glasses" && glassesStyle === "modern"}
                        onClick={() => { setSelectedFilter("glasses"); setGlassesStyle("modern"); }}
                      />
                      <FilterPreview
                        filterType="glasses"
                        style="vintage"
                        label="Vintage"
                        isActive={selectedFilter === "glasses" && glassesStyle === "vintage"}
                        onClick={() => { setSelectedFilter("glasses"); setGlassesStyle("vintage"); }}
                      />
                      <FilterPreview
                        filterType="beauty"
                        label="Beauty"
                        isActive={selectedFilter === "beauty"}
                        onClick={() => setSelectedFilter("beauty")}
                      />
                      <FilterPreview
                        filterType="fire"
                        label="Fire"
                        isActive={selectedFilter === "fire"}
                        onClick={() => setSelectedFilter("fire")}
                      />
                    </div>
                  </SettingCard>
                </>
              )}

              {/* Effects Tab */}
              {activeTab === "effects" && (
                <>
                  <SettingCard title="Beauty Filter" icon="✨" description="Adjust skin smoothing intensity">
                    <EnhancedSlider
                      min={0}
                      max={100}
                      value={beautyIntensity}
                      onChange={setBeautyIntensity}
                      label="Intensity"
                      unit="%"
                    />
                  </SettingCard>
                </>
              )}

              {/* Display Tab */}
              {activeTab === "display" && (
                <>
                  <SettingCard title="Background Mode" icon="🌄">
                    <ToggleSwitch
                      checked={backgroundMode === 'replace'}
                      onChange={(checked) => setBackgroundMode(checked ? 'replace' : 'blur')}
                      label={`Background Replacement ${backgroundMode === 'replace' ? 'ON' : 'OFF'}`}
                    />
                    <div style={{ 
                      fontSize: '12px', 
                      color: '#4CAF50',
                      marginTop: '8px'
                    }}>
                      ✅ Using background.jpg from public folder
                    </div>
                  </SettingCard>

                  <SettingCard title="Background Blur" icon="🌫️">
                    <ToggleSwitch
                      checked={blurEnabled}
                      onChange={setBlurEnabled}
                      label="Enable Blur"
                      disabled={backgroundMode === 'replace'}
                    />
                    <EnhancedSlider
                      min={5}
                      max={50}
                      value={blurIntensity}
                      onChange={setBlurIntensity}
                      label="Blur Intensity"
                      unit="px"
                      disabled={backgroundMode === 'replace'}
                    />
                  </SettingCard>

                  <SettingCard title="View Options" icon="👁️">
                    <ToggleSwitch
                      checked={mirrorView}
                      onChange={setMirrorView}
                      label={`Mirror View ${mirrorView ? "ON" : "OFF"}`}
                    />
                  </SettingCard>

                  <SettingCard title="Face Mesh" icon="🔷" description="Visualize face landmarks">
                    <ToggleSwitch
                      checked={showFaceMesh}
                      onChange={setShowFaceMesh}
                      label="Show Face Mesh"
                    />
                    <label>
                      <span>Mesh Color</span>
                      <input
                        type="color"
                        value={meshColor}
                        onChange={(e) => setMeshColor(e.target.value)}
                      />
                    </label>
                  </SettingCard>

                  <SettingCard title="Face Box" icon="📦" description="Show bounding box around face">
                    <ToggleSwitch
                      checked={showFaceBox}
                      onChange={setShowFaceBox}
                      label="Show Face Box"
                    />
                    <label>
                      <span>Box Color</span>
                      <input
                        type="color"
                        value={boxColor}
                        onChange={(e) => setBoxColor(e.target.value)}
                      />
                    </label>
                  </SettingCard>
                </>
              )}

              {/* Advanced Tab */}
              {activeTab === "advanced" && (
                <>
                  <SettingCard title="Debug Mode" icon="🐛" description="Test background image without segmentation">
                    <ToggleSwitch
                      checked={debugMode}
                      onChange={setDebugMode}
                      label="Debug Background Only"
                    />
                    <p style={{ fontSize: '12px', color: '#aaa', marginTop: '8px' }}>
                      Shows background image only (no person segmentation) for testing
                    </p>
                  </SettingCard>

                  <SettingCard title="Background Status" icon="📊">
                    <div style={{ fontSize: '12px', color: '#ddd' }}>
                      <div>Mode: {backgroundMode}</div>
                      <div>Background: background.jpg</div>
                      <div>Type: CSS Background Image</div>
                    </div>
                  </SettingCard>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
