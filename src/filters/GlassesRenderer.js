/**
 * @file GlassesRenderer.js
 * @description Enhanced realistic glasses rendering utilities
 * @author Your Name
 * @license MIT
 */

const GLASSES_STYLES = {
  classic: {
    frameColor: '#2C2C2C',
    frameWidth: 2,
    lensOpacity: 0.15,
    lensTint: '#e6f3ff',
    frameStyle: 'rectangular',
    bridgeWidth: 12,
    templeLength: 45,
    frameCurve: 0.2
  },
  sunglasses: {
    frameColor: '#1a1a1a',
    frameWidth: 3,
    lensOpacity: 0.85,
    lensTint: '#0d1117',
    frameStyle: 'aviator',
    bridgeWidth: 18,
    templeLength: 50,
    frameCurve: 0.15
  },
  round: {
    frameColor: '#8B4513',
    frameWidth: 4,
    lensOpacity: 0.2,
    lensTint: '#f0f8ff',
    frameStyle: 'round',
    bridgeWidth: 15,
    templeLength: 40,
    frameCurve: 0.8
  },
  'cat-eye': {
    frameColor: '#8B008B',
    frameWidth: 3,
    lensOpacity: 0.25,
    lensTint: '#ffe4e6',
    frameStyle: 'cat-eye',
    bridgeWidth: 14,
    templeLength: 42,
    frameCurve: 0.3
  },
  modern: {
    frameColor: '#4a90e2',
    frameWidth: 2,
    lensOpacity: 0.1,
    lensTint: '#f0f8ff',
    frameStyle: 'modern',
    bridgeWidth: 16,
    templeLength: 48,
    frameCurve: 0.25
  },
  vintage: {
    frameColor: '#d4af37',
    frameWidth: 4,
    lensOpacity: 0.15,
    lensTint: '#fffacd',
    frameStyle: 'vintage',
    bridgeWidth: 20,
    templeLength: 55,
    frameCurve: 0.4
  }
};

/**
 * Calculates glasses position using multiple face landmarks for better accuracy
 * @param {Array} landmarks - MediaPipe landmarks
 * @param {Object} style - Glasses style configuration
 * @param {HTMLCanvasElement} canvas - Canvas element
 * @returns {Object} Enhanced glasses position data
 */
function calculateGlassesPosition(landmarks, style, canvas) {
  // Use multiple landmarks for better accuracy
  const leftEyeCenter = landmarks[468] || landmarks[33] || landmarks[133];
  const rightEyeCenter = landmarks[473] || landmarks[362] || landmarks[263];
  const leftEyeTop = landmarks[159] || landmarks[145];
  const rightEyeTop = landmarks[386] || landmarks[374];
  const nose = landmarks[1];
  
  if (!leftEyeCenter || !rightEyeCenter || !nose) return null;

  // Convert normalized coordinates to pixel coordinates
  const leftX = leftEyeCenter.x * canvas.width;
  const leftY = leftEyeCenter.y * canvas.height;
  const rightX = rightEyeCenter.x * canvas.width;
  const rightY = rightEyeCenter.y * canvas.height;
  const noseX = nose.x * canvas.width;
  const noseY = nose.y * canvas.height;
  
  const eyeDistance = Math.sqrt((rightX - leftX) ** 2 + (rightY - leftY) ** 2);
  const faceWidth = Math.sqrt((rightX - noseX) ** 2 + (rightY - noseY) ** 2) * 2;
  
  // Enhanced positioning based on style
  let frameWidth, frameHeight, lensSize;
  
  switch (style.frameStyle) {
    case 'round':
      lensSize = eyeDistance * 0.55;
      frameWidth = lensSize * 2.2;
      frameHeight = lensSize * 2.2;
      break;
    case 'aviator':
      lensSize = eyeDistance * 0.6;
      frameWidth = lensSize * 2.1;
      frameHeight = lensSize * 1.4;
      break;
    case 'cat-eye':
      lensSize = eyeDistance * 0.5;
      frameWidth = lensSize * 2.0;
      frameHeight = lensSize * 1.2;
      break;
    case 'modern':
      lensSize = eyeDistance * 0.52;
      frameWidth = lensSize * 2.0;
      frameHeight = lensSize * 1.3;
      break;
    case 'vintage':
      lensSize = eyeDistance * 0.58;
      frameWidth = lensSize * 2.3;
      frameHeight = lensSize * 1.6;
      break;
    default: // rectangular
      lensSize = eyeDistance * 0.52;
      frameWidth = lensSize * 2.0;
      frameHeight = lensSize * 1.4;
  }
  
  const centerX = (leftX + rightX) / 2;
  const centerY = (leftY + rightY) / 2;
  
  // Calculate rotation based on eye line
  const angle = Math.atan2(rightY - leftY, rightX - leftX);
  
  // Position adjustments for different styles
  let leftOffset, rightOffset, verticalOffset;
  
  switch (style.frameStyle) {
    case 'cat-eye':
      leftOffset = eyeDistance * 0.15;
      rightOffset = eyeDistance * 0.15;
      verticalOffset = -lensSize * 0.1;
      break;
    case 'aviator':
      leftOffset = eyeDistance * 0.1;
      rightOffset = eyeDistance * 0.1;
      verticalOffset = -lensSize * 0.05;
      break;
    case 'round':
      leftOffset = eyeDistance * 0.05;
      rightOffset = eyeDistance * 0.05;
      verticalOffset = 0;
      break;
    default:
      leftOffset = eyeDistance * 0.12;
      rightOffset = eyeDistance * 0.12;
      verticalOffset = -lensSize * 0.08;
  }
  
  const leftLens = {
    x: leftX - leftOffset - lensSize * 0.5,
    y: leftY + verticalOffset - lensSize * 0.4,
    width: lensSize,
    height: lensSize * 0.8,
    centerX: leftX,
    centerY: leftY + verticalOffset,
    radius: style.frameStyle === 'round' ? lensSize * 0.4 : lensSize * 0.3
  };
  
  const rightLens = {
    x: rightX + rightOffset - lensSize * 0.5,
    y: rightY + verticalOffset - lensSize * 0.4,
    width: lensSize,
    height: lensSize * 0.8,
    centerX: rightX,
    centerY: rightY + verticalOffset,
    radius: style.frameStyle === 'round' ? lensSize * 0.4 : lensSize * 0.3
  };

  return {
    centerX,
    centerY,
    angle,
    eyeDistance,
    faceWidth,
    frameWidth,
    frameHeight,
    lensSize,
    leftLens,
    rightLens,
    bridgeX: centerX - style.bridgeWidth / 2,
    bridgeY: centerY + verticalOffset - 2,
    noseX,
    noseY,
    style: style.frameStyle
  };
}

/**
 * Helper function to draw rounded rectangle path
 */
function drawRoundedRectPath(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Helper function to draw lens with gradient and effects
 */
function drawLens(ctx, lens, position, style) {
  const gradient = ctx.createRadialGradient(
    lens.centerX - position.centerX, lens.centerY - position.centerY, 0,
    lens.centerX - position.centerX, lens.centerY - position.centerY, lens.width / 2
  );
  
  // Enhanced lens gradients based on style
  if (style.lensTint === '#0d1117') {
    // Sunglasses gradient
    gradient.addColorStop(0, '#1a1a1a');
    gradient.addColorStop(0.7, style.lensTint);
    gradient.addColorStop(1, '#050505');
  } else {
    // Regular glasses gradient
    gradient.addColorStop(0, style.lensTint);
    gradient.addColorStop(0.3, '#f8f9fa');
    gradient.addColorStop(0.7, style.lensTint);
    gradient.addColorStop(1, '#e9ecef');
  }

  ctx.fillStyle = gradient;
  ctx.globalAlpha = style.lensOpacity;
  
  // Create lens shape based on style
  if (style.frameStyle === 'round') {
    ctx.beginPath();
    ctx.arc(
      lens.centerX - position.centerX,
      lens.centerY - position.centerY,
      lens.width / 2,
      0,
      2 * Math.PI
    );
    ctx.fill();
  } else if (style.frameStyle === 'cat-eye') {
    // Cat-eye shape
    ctx.save();
    ctx.translate(lens.centerX - position.centerX, lens.centerY - position.centerY);
    ctx.scale(1.2, 0.8);
    ctx.beginPath();
    ctx.arc(0, 0, lens.width / 2, 0, 2 * Math.PI);
    ctx.restore();
    ctx.fill();
  } else {
    // Rectangular with rounded corners
    drawRoundedRectPath(
      ctx,
      lens.x - position.centerX,
      lens.y - position.centerY,
      lens.width,
      lens.height,
      lens.radius || 8
    );
    ctx.fill();
  }
}

/**
 * Helper function to draw frame outline
 */
function drawFrame(ctx, lens, position, style) {
  ctx.globalAlpha = 1;
  ctx.strokeStyle = style.frameColor;
  ctx.lineWidth = style.frameWidth;
  ctx.lineJoin = 'round';
  
  if (style.frameStyle === 'round') {
    ctx.beginPath();
    ctx.arc(
      lens.centerX - position.centerX,
      lens.centerY - position.centerY,
      lens.width / 2,
      0,
      2 * Math.PI
    );
    ctx.stroke();
  } else if (style.frameStyle === 'cat-eye') {
    // Cat-eye frame outline
    ctx.save();
    ctx.translate(lens.centerX - position.centerX, lens.centerY - position.centerY);
    ctx.scale(1.2, 0.8);
    ctx.beginPath();
    ctx.arc(0, 0, lens.width / 2, 0, 2 * Math.PI);
    ctx.restore();
    ctx.stroke();
  } else {
    // Rectangular frame
    drawRoundedRectPath(
      ctx,
      lens.x - position.centerX,
      lens.y - position.centerY,
      lens.width,
      lens.height,
      lens.radius || 8
    );
    ctx.stroke();
  }
}

/**
 * Helper function to draw lens reflections
 */
function drawReflections(ctx, lens, position, style) {
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  
  // Main reflection
  const reflectionX = lens.x - position.centerX + lens.width * 0.1;
  const reflectionY = lens.y - position.centerY + lens.height * 0.05;
  const reflectionWidth = lens.width * 0.2;
  const reflectionHeight = lens.height * 0.6;
  
  if (style.frameStyle === 'round') {
    ctx.beginPath();
    ctx.arc(
      lens.centerX - position.centerX + lens.width * 0.15,
      lens.centerY - position.centerY - lens.height * 0.1,
      lens.width * 0.12,
      0,
      2 * Math.PI
    );
    ctx.fill();
  } else {
    drawRoundedRectPath(ctx, reflectionX, reflectionY, reflectionWidth, reflectionHeight, 3);
    ctx.fill();
  }
  
  // Secondary reflection
  if (style.lensOpacity < 0.8) {
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    const secondReflectionX = lens.x - position.centerX + lens.width * 0.05;
    const secondReflectionY = lens.y - position.centerY + lens.height * 0.4;
    const secondReflectionWidth = lens.width * 0.15;
    const secondReflectionHeight = lens.height * 0.3;
    
    drawRoundedRectPath(ctx, secondReflectionX, secondReflectionY, secondReflectionWidth, secondReflectionHeight, 2);
    ctx.fill();
  }
}

/**
 * Helper function to draw bridge and temples
 */
function drawFrameDetails(ctx, position, style) {
  const { centerX, centerY, leftLens, rightLens, lensSize } = position;
  
  // Bridge
  const bridgeX = centerX - position.centerX;
  const bridgeY = centerY - position.centerY;
  
  ctx.strokeStyle = style.frameColor;
  ctx.lineWidth = style.frameWidth + 1;
  ctx.lineCap = 'round';
  
  // Main bridge
  ctx.beginPath();
  if (style.frameStyle === 'aviator') {
    // Teardrop bridge for aviator style
    ctx.moveTo(bridgeX - style.bridgeWidth / 2, bridgeY);
    ctx.quadraticCurveTo(bridgeX, bridgeY - 8, bridgeX + style.bridgeWidth / 2, bridgeY);
  } else {
    // Simple straight bridge
    ctx.moveTo(bridgeX - style.bridgeWidth / 2, bridgeY);
    ctx.lineTo(bridgeX + style.bridgeWidth / 2, bridgeY);
  }
  ctx.stroke();
  
  // Temples (sides)
  const templeY = bridgeY;
  const leftTempleStart = leftLens.x - position.centerX;
  const rightTempleEnd = rightLens.x - position.centerX + rightLens.width;
  
  ctx.lineWidth = style.frameWidth;
  
  // Left temple
  ctx.beginPath();
  ctx.moveTo(leftTempleStart, templeY);
  ctx.lineTo(leftTempleStart - style.templeLength, templeY - 2);
  ctx.stroke();
  
  // Right temple
  ctx.beginPath();
  ctx.moveTo(rightTempleEnd, templeY);
  ctx.lineTo(rightTempleEnd + style.templeLength, templeY - 2);
  ctx.stroke();
  
  // Add temple tips for vintage and modern styles
  if (style.frameStyle === 'vintage') {
    ctx.lineWidth = style.frameWidth + 1;
    
    // Left temple tip
    ctx.beginPath();
    ctx.moveTo(leftTempleStart - style.templeLength, templeY - 2);
    ctx.lineTo(leftTempleStart - style.templeLength + 8, templeY - 1);
    ctx.stroke();
    
    // Right temple tip
    ctx.beginPath();
    ctx.moveTo(rightTempleEnd + style.templeLength, templeY - 2);
    ctx.lineTo(rightTempleEnd + style.templeLength - 8, templeY - 1);
    ctx.stroke();
  }
}

/**
 * Enhanced glasses rendering function
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {Array} landmarks - MediaPipe landmarks
 * @param {string} styleName - Glasses style name
 * @param {HTMLCanvasElement} canvas - Canvas element
 * @param {boolean} shouldMirror - Whether to mirror the rendering
 */
export function renderGlasses(ctx, landmarks, styleName = 'classic', canvas, shouldMirror) {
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

  // Draw lenses first (behind frames)
  drawLens(ctx, position.leftLens, position, style);
  drawLens(ctx, position.rightLens, position, style);
  
  // Draw frames
  drawFrame(ctx, position.leftLens, position, style);
  drawFrame(ctx, position.rightLens, position, style);
  
  // Draw bridge and temples
  drawFrameDetails(ctx, position, style);
  
  // Draw reflections on top
  drawReflections(ctx, position.leftLens, position, style);
  drawReflections(ctx, position.rightLens, position, style);

  ctx.restore();
}
