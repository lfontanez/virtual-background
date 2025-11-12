/**
 * @file GlassesRenderer.js
 * @description Enhanced glasses rendering utilities
 * @author Your Name
 * @license MIT
 */

const GLASSES_STYLES = {
  classic: {
    frameColor: '#000000',
    frameWidth: 3,
    lensOpacity: 0.1,
    lensGradient: { inner: '#ffffff', outer: '#cccccc' }
  },
  sunglasses: {
    frameColor: '#000000',
    frameWidth: 4,
    lensOpacity: 0.8,
    lensGradient: { inner: '#333333', outer: '#000000' }
  },
  round: {
    frameColor: '#8B4513',
    frameWidth: 5,
    lensOpacity: 0.15,
    lensGradient: { inner: '#ffffff', outer: '#dddddd' }
  },
  'cat-eye': {
    frameColor: '#FF1493',
    frameWidth: 6,
    lensOpacity: 0.2,
    lensGradient: { inner: '#ffffff', outer: '#ffcccb' }
  }
};

/**
 * Calculates glasses position and rotation from eye landmarks
 * @param {Array} landmarks - MediaPipe landmarks
 * @param {Object} style - Glasses style configuration
 * @param {HTMLCanvasElement} canvas - Canvas element
 * @returns {Object} Glasses position data
 */
function calculateGlassesPosition(landmarks, style, canvas) {
  const leftEye = landmarks[33] || landmarks[133];
  const rightEye = landmarks[362] || landmarks[263];
  
  if (!leftEye || !rightEye) return null;

  const leftX = leftEye.x * canvas.width;
  const leftY = leftEye.y * canvas.height;
  const rightX = rightEye.x * canvas.width;
  const rightY = rightEye.y * canvas.height;

  const eyeDistance = Math.sqrt((rightX - leftX) ** 2 + (rightY - leftY) ** 2);
  const centerX = (leftX + rightX) / 2;
  const centerY = (leftY + rightY) / 2;
  
  const angle = Math.atan2(rightY - leftY, rightX - leftX);
  
  const frameWidth = eyeDistance * 1.5;
  const frameHeight = frameWidth * 0.4;
  
  const leftLens = {
    x: leftX - eyeDistance * 0.1,
    y: leftY,
    width: frameWidth * 0.4,
    height: frameHeight,
    centerX: leftX,
    centerY: leftY
  };
  
  const rightLens = {
    x: rightX + eyeDistance * 0.1 - frameWidth * 0.4,
    y: rightY,
    width: frameWidth * 0.4,
    height: frameHeight,
    centerX: rightX,
    centerY: rightY
  };

  return {
    centerX,
    centerY,
    angle,
    eyeDistance,
    frameWidth,
    frameHeight,
    leftLens,
    rightLens,
    bridgeX: (leftX + rightX) / 2,
    bridgeY: (leftY + rightY) / 2
  };
}

/**
 * Renders glasses with specified style
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {Array} landmarks - MediaPipe landmarks
 * @param {string} styleName - Glasses style name
 * @param {HTMLCanvasElement} canvas - Canvas element
 * @param {boolean} shouldMirror - Whether to mirror the rendering
 */
export function renderGlasses(ctx, landmarks, styleName = 'classic', canvas, shouldMirror = false) {
  const style = GLASSES_STYLES[styleName] || GLASSES_STYLES.classic;
  const position = calculateGlassesPosition(landmarks, style, canvas);
  
  if (!position) return;

  ctx.save();

  // Mirror transformation
  if (shouldMirror) {
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
  }

  // Rotate to match eye angle
  ctx.translate(position.centerX, position.centerY);
  ctx.rotate(position.angle);

  const { leftLens, rightLens, bridgeX, bridgeY, frameWidth, frameHeight } = position;
  
  // Adjust coordinates after rotation
  const localBridgeX = bridgeX - position.centerX;
  const localBridgeY = bridgeY - position.centerY;

  // Render left lens
  const leftGradient = ctx.createRadialGradient(
    leftLens.centerX - position.centerX, leftLens.centerY - position.centerY, 0,
    leftLens.centerX - position.centerX, leftLens.centerY - position.centerY, leftLens.width / 2
  );
  leftGradient.addColorStop(0, style.lensGradient.inner);
  leftGradient.addColorStop(1, style.lensGradient.outer);

  ctx.fillStyle = leftGradient;
  ctx.globalAlpha = style.lensOpacity;
  ctx.fillRect(leftLens.x - position.centerX, leftLens.y - position.centerY, leftLens.width, leftLens.height);
  
  // Render right lens
  const rightGradient = ctx.createRadialGradient(
    rightLens.centerX - position.centerX, rightLens.centerY - position.centerY, 0,
    rightLens.centerX - position.centerX, rightLens.centerY - position.centerY, rightLens.width / 2
  );
  rightGradient.addColorStop(0, style.lensGradient.inner);
  rightGradient.addColorStop(1, style.lensGradient.outer);

  ctx.fillStyle = rightGradient;
  ctx.fillRect(rightLens.x - position.centerX, rightLens.y - position.centerY, rightLens.width, rightLens.height);
  
  // Render frames
  ctx.globalAlpha = 1;
  ctx.strokeStyle = style.frameColor;
  ctx.lineWidth = style.frameWidth;
  
  // Left frame
  ctx.strokeRect(leftLens.x - position.centerX, leftLens.y - position.centerY, leftLens.width, leftLens.height);
  
  // Right frame
  ctx.strokeRect(rightLens.x - position.centerX, rightLens.y - position.centerY, rightLens.width, rightLens.height);
  
  // Bridge
  ctx.beginPath();
  ctx.moveTo(localBridgeX - frameWidth * 0.05, localBridgeY);
  ctx.lineTo(localBridgeX + frameWidth * 0.05, localBridgeY);
  ctx.stroke();
  
  // Temples (sides)
  ctx.beginPath();
  ctx.moveTo(leftLens.x - position.centerX, localBridgeY);
  ctx.lineTo(leftLens.x - position.centerX - frameWidth * 0.3, localBridgeY);
  ctx.moveTo(rightLens.x - position.centerX + rightLens.width, localBridgeY);
  ctx.lineTo(rightLens.x - position.centerX + rightLens.width + frameWidth * 0.3, localBridgeY);
  ctx.stroke();

  // Add reflections
  ctx.globalAlpha = 0.6;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  
  // Left lens reflection
  ctx.fillRect(
    leftLens.x - position.centerX + leftLens.width * 0.1,
    leftLens.y - position.centerY + leftLens.height * 0.1,
    leftLens.width * 0.15,
    leftLens.height * 0.8
  );
  
  // Right lens reflection
  ctx.fillRect(
    rightLens.x - position.centerX + rightLens.width * 0.1,
    rightLens.y - position.centerY + rightLens.height * 0.1,
    rightLens.width * 0.15,
    rightLens.height * 0.8
  );

  ctx.restore();
}
