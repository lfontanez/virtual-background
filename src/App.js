import { useEffect, useRef, useState } from "react";
import { SelfieSegmentation } from "@mediapipe/selfie_segmentation";
import "./App.css";

function App() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const contextRef = useRef(null);
  const selfieRef = useRef(null);
  const frameLoopRef = useRef(null);

  const [blurEnabled, setBlurEnabled] = useState(true);
  const [mirrorView, setMirrorView] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [blurIntensity, setBlurIntensity] = useState(20);

  // Update CSS variable when blur intensity changes
  useEffect(() => {
    document.documentElement.style.setProperty('--blur-intensity', `${blurIntensity}px`);
  }, [blurIntensity]);

  useEffect(() => {
    const ctx = canvasRef.current.getContext("2d");
    contextRef.current = ctx;

    /** Initialize MediaPipe once */
    selfieRef.current = new SelfieSegmentation({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/${file}`,
    });

    selfieRef.current.setOptions({
      modelSelection: 1,
      selfieMode: true,
    });

    selfieRef.current.onResults(onResults);

    /** Loop frames -> MediaPipe */
    const sendToMP = async () => {
      const model = selfieRef.current;
      if (
        model &&
        videoRef.current &&
        videoRef.current.videoWidth > 0 &&
        videoRef.current.videoHeight > 0
      ) {
        try {
          await model.send({ image: videoRef.current });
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
      selfieRef.current = null;
      const tracks = videoRef.current?.srcObject?.getTracks();
      tracks?.forEach((t) => t.stop());
    };
  }, []); // 👈 initialize only once!

  /** Drawing results callback */
  const onResults = (results) => {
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

    ctx.restore();
  };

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
