/**
 * @file BeautyFilter.js
 * @description Beauty filter utilities for skin smoothing
 * @author Your Name
 * @license MIT
 */

const EYE_INDICES = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246];
const LIP_INDICES = [61, 84, 17, 314, 405, 320, 307, 375, 321, 308, 324, 318];
const BROW_INDICES = [70, 63, 105, 66, 107, 69, 68, 104, 108, 109, 151, 337, 299, 333, 298, 301];

/**
 * Creates a face region mask from landmarks
 * @param {Array} landmarks - MediaPipe landmarks array
 * @param {HTMLCanvasElement} canvas - Canvas element
 * @returns {Path2D} Face mask path
 */
export function createFaceMask(landmarks, canvas) {
  if (!landmarks || landmarks.length === 0) {
    return new Path2D();
  }

  const path = new Path2D();
  
  // Create a convex hull of the face points
  const points = landmarks.map(landmark => ({
    x: landmark.x * canvas.width,
    y: landmark.y * canvas.height
  }));

  // Simplified face outline points (using specific landmark indices)
  const faceOutline = [
    10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
    397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
    172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109
  ];

  if (faceOutline.length > 0) {
    path.moveTo(points[faceOutline[0]].x, points[faceOutline[0]].y);
    for (let i = 1; i < faceOutline.length; i++) {
      path.lineTo(points[faceOutline[i]].x, points[faceOutline[i]].y);
    }
    path.closePath();
  }

  // Add eye, lip, and brow exclusion regions
  const exclusionRegions = new Path2D();
  
  // Add eye regions
  const leftEyeCenter = points[33] || points[133];
  const rightEyeCenter = points[362] || points[263];
  if (leftEyeCenter && rightEyeCenter) {
    const eyeRadius = Math.abs(rightEyeCenter.x - leftEyeCenter.x) * 0.3;
    exclusionRegions.arc(leftEyeCenter.x, leftEyeCenter.y, eyeRadius, 0, 2 * Math.PI);
    exclusionRegions.arc(rightEyeCenter.x, rightEyeCenter.y, eyeRadius, 0, 2 * Math.PI);
  }

  // Add lip region
  const lipCenter = points[13] || points[14];
  if (lipCenter) {
    exclusionRegions.ellipse(lipCenter.x, lipCenter.y + 10, 25, 15, 0, 0, 2 * Math.PI);
  }

  // Add brow regions
  const leftBrowCenter = points[70] || points[63];
  const rightBrowCenter = points[107] || points[69];
  if (leftBrowCenter && rightBrowCenter) {
    const browWidth = Math.abs(rightBrowCenter.x - leftBrowCenter.x) * 0.4;
    exclusionRegions.rect(leftBrowCenter.x - browWidth/2, leftBrowCenter.y - 15, browWidth, 20);
    exclusionRegions.rect(rightBrowCenter.x - browWidth/2, rightBrowCenter.y - 15, browWidth, 20);
  }

  return { faceMask: path, exclusionRegions };
}

/**
 * Applies skin smoothing using bilateral-like filter
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {HTMLCanvasElement} canvas - Canvas element
 * @param {Array} landmarks - MediaPipe landmarks
 * @param {number} intensity - Smoothing intensity (0-1)
 */
export function applySkinSmoothing(ctx, canvas, landmarks, intensity = 0.5) {
  if (!landmarks || landmarks.length === 0) return;
  
  // Early exit if intensity is 0
  if (intensity <= 0) return;

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const width = canvas.width;
  const height = canvas.height;

  // Memoize face mask based on canvas size and landmarks
  const cacheKey = `${width}x${height}-${landmarks.length}`;
  let cachedMask = applySkinSmoothing._maskCache?.get(cacheKey);
  
  if (!cachedMask) {
    cachedMask = createFaceMask(landmarks, canvas);
    if (!applySkinSmoothing._maskCache) {
      applySkinSmoothing._maskCache = new Map();
    }
    // Limit cache size to prevent memory leaks
    if (applySkinSmoothing._maskCache.size > 10) {
      const firstKey = applySkinSmoothing._maskCache.keys().next().value;
      applySkinSmoothing._maskCache.delete(firstKey);
    }
    applySkinSmoothing._maskCache.set(cacheKey, cachedMask);
  }

  const { faceMask, exclusionRegions } = cachedMask;
  
  // Create temporary canvas for mask
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = width;
  maskCanvas.height = height;
  const maskCtx = maskCanvas.getContext('2d');
  maskCtx.fillStyle = '#000';
  maskCtx.fillRect(0, 0, width, height);
  maskCtx.fillStyle = '#fff';
  maskCtx.fill(faceMask);
  maskCtx.globalCompositeOperation = 'destination-out';
  maskCtx.fill(exclusionRegions);
  maskCtx.globalCompositeOperation = 'source-over';

  const maskData = maskCtx.getImageData(0, 0, width, height).data;

  // Apply bilateral filter (reduced kernel size for performance)
  const filterRadius = Math.floor(intensity * 5) + 3; // Reduced from 10 to 5
  const sigmaColor = 50;
  const sigmaSpace = 50;

  const output = new Uint8ClampedArray(data);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      
      // Skip if not in face mask
      if (maskData[idx] === 0) continue;

      let weightSum = 0;
      let colorSum = [0, 0, 0];

      for (let dy = -filterRadius; dy <= filterRadius; dy++) {
        for (let dx = -filterRadius; dx <= filterRadius; dx++) {
          const ny = y + dy;
          const nx = x + dx;

          if (ny < 0 || ny >= height || nx < 0 || nx >= width) continue;

          const nIdx = (ny * width + nx) * 4;
          const spatialWeight = Math.exp(-(dx * dx + dy * dy) / (2 * sigmaSpace * sigmaSpace));
          const colorWeight = Math.exp(-((data[nIdx] - data[idx]) ** 2 + 
                                      (data[nIdx + 1] - data[idx + 1]) ** 2 + 
                                      (data[nIdx + 2] - data[idx + 2]) ** 2) / 
                                     (2 * sigmaColor * sigmaColor));

          const weight = spatialWeight * colorWeight;
          weightSum += weight;

          colorSum[0] += data[nIdx] * weight;
          colorSum[1] += data[nIdx + 1] * weight;
          colorSum[2] += data[nIdx + 2] * weight;
        }
      }

      if (weightSum > 0) {
        output[idx] = colorSum[0] / weightSum;
        output[idx + 1] = colorSum[1] / weightSum;
        output[idx + 2] = colorSum[2] / weightSum;
        output[idx + 3] = data[idx + 3];
      }
    }
  }

  // Blend with original based on intensity
  for (let i = 0; i < data.length; i += 4) {
    if (maskData[i] === 0) continue;
    
    data[i] = data[i] * (1 - intensity) + output[i] * intensity;
    data[i + 1] = data[i + 1] * (1 - intensity) + output[i + 1] * intensity;
    data[i + 2] = data[i + 2] * (1 - intensity) + output[i + 2] * intensity;
  }

  ctx.putImageData(imageData, 0, 0);
}
