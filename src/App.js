import { useEffect, useRef, useState, useCallback } from "react";
import { SelfieSegmentation } from "@mediapipe/selfie_segmentation";
import { FaceMesh } from "@mediapipe/face_mesh";
import "./App.css";

function App() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const contextRef = useRef(null);
  const selfieRef = useRef(null);
  const faceMeshRef = useRef(null);
  const frameLoopRef = useRef(null);

  const [blurEnabled, setBlurEnabled] = useState(true);
  const [mirrorView, setMirrorView] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [blurIntensity, setBlurIntensity] = useState(20);
  const [selectedFilter, setSelectedFilter] = useState("none");
  const [faceDetected, setFaceDetected] = useState(false);
  const [faceLandmarks, setFaceLandmarks] = useState(null);
  const [showFaceMesh, setShowFaceMesh] = useState(false);
  const [showFaceBox, setShowFaceBox] = useState(false);
  const [meshColor, setMeshColor] = useState("#00ff00");
  const [boxColor, setBoxColor] = useState("#ff0000");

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

    selfieRef.current.onResults(onResults);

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
      if (videoEl) {
        const tracks = videoEl.srcObject?.getTracks();
        tracks?.forEach((t) => t.stop());
      }
    };
  }, [onFaceMeshResults, onResults]); // 👈 initialize only once!

  const onFaceMeshResults = useCallback((results) => {
    if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
      setFaceDetected(true);
      setFaceLandmarks(results.multiFaceLandmarks[0]);
    } else {
      setFaceDetected(false);
      setFaceLandmarks(null);
    }
  }, []);

  const applyFilters = useCallback((ctx, canvas, landmarks) => {
    if (!landmarks) return;

    ctx.save();

    if (selectedFilter === "glasses") {
      // Glasses filter coordinates (approximate eye positions)
      const leftEye = landmarks[33]; // Left eye outer corner
      const rightEye = landmarks[263]; // Right eye outer corner

      if (leftEye && rightEye) {
        const leftEyeX = leftEye.x * canvas.width;
        const leftEyeY = leftEye.y * canvas.height;
        const rightEyeX = rightEye.x * canvas.width;
        const rightEyeY = rightEye.y * canvas.height;

        const eyeDistance = Math.sqrt(
          Math.pow(rightEyeX - leftEyeX, 2) + Math.pow(rightEyeY - leftEyeY, 2)
        );

        // Draw glasses frame
        const frameWidth = eyeDistance * 1.2;
        const frameHeight = eyeDistance * 0.4;
        const centerY = (leftEyeY + rightEyeY) / 2;

        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 3;
        ctx.fillStyle = "rgba(0, 0, 0, 0.1)";

        // Left lens
        ctx.beginPath();
        ctx.ellipse(
          leftEyeX - eyeDistance * 0.1,
          centerY,
          frameWidth * 0.3,
          frameHeight,
          0,
          0,
          2 * Math.PI
        );
        ctx.fill();
        ctx.stroke();

        // Right lens
        ctx.beginPath();
        ctx.ellipse(
          rightEyeX + eyeDistance * 0.1,
          centerY,
          frameWidth * 0.3,
          frameHeight,
          0,
          0,
          2 * Math.PI
        );
        ctx.fill();
        ctx.stroke();

        // Bridge
        ctx.beginPath();
        ctx.moveTo(leftEyeX + frameWidth * 0.3, centerY);
        ctx.lineTo(rightEyeX - frameWidth * 0.3, centerY);
        ctx.stroke();

        // Temples (sides)
        ctx.beginPath();
        ctx.moveTo(leftEyeX - frameWidth * 0.3, centerY);
        ctx.lineTo(leftEyeX - frameWidth * 0.5, centerY);
        ctx.moveTo(rightEyeX + frameWidth * 0.3, centerY);
        ctx.lineTo(rightEyeX + frameWidth * 0.5, centerY);
        ctx.stroke();
      }
    }

    // Draw face mesh
    if (showFaceMesh) {
      ctx.save();
      ctx.fillStyle = meshColor;
      for (const landmark of landmarks) {
        const x = landmark.x * canvas.width;
        const y = landmark.y * canvas.height;
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.restore();
    }

    // Draw face box
    if (showFaceBox) {
      let minX = landmarks[0].x * canvas.width;
      let minY = landmarks[0].y * canvas.height;
      let maxX = minX;
      let maxY = minY;

      for (const landmark of landmarks) {
        const x = landmark.x * canvas.width;
        const y = landmark.y * canvas.height;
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
  }, [selectedFilter, showFaceMesh, showFaceBox, meshColor, boxColor]);

  const onResults = useCallback((results) => {
    const ctx = contextRef.current;
    const canvas = canvasRef.current;
    if (!ctx) return;

    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Mirror horizontally if enabled
    if (mirrorView) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    // Draw segmentation mask
    ctx.drawImage(results.segmentationMask, 0, 0, canvas.width, canvas.height);

    // Keep only the person (foreground)
    ctx.globalCompositeOperation = "source-in";
    ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);

    // Apply filters on top
    if (faceLandmarks && selectedFilter !== "none") {
      applyFilters(ctx, canvas, faceLandmarks);
    }

    ctx.restore();
  }, [mirrorView, faceLandmarks, selectedFilter, applyFilters, showFaceMesh, showFaceBox, meshColor, boxColor]);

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
        className={`person-canvas ${mirrorView ? "mirror" : ""}`}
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
                    Mirror View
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
                  </select>
                </label>
                <div className="face-status">
                  <span>
                    Face Detection: {faceDetected ? "✓ Detected" : "✗ Not Found"}
                  </span>
                </div>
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

      {/* Bottom controls */}
      <div className="controls">
        <button onClick={() => setBlurEnabled(!blurEnabled)}>
          {blurEnabled ? "Disable Blur" : "Enable Blur"}
        </button>
        <button onClick={() => setMirrorView(!mirrorView)}>
          {mirrorView ? "Normal View" : "Mirror View"}
        </button>
      </div>
    </div>
  );
}

export default App;
