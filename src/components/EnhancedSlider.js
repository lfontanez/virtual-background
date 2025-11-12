import { useEffect, useRef } from 'react';
import './EnhancedSlider.css';

/**
 * EnhancedSlider Component
 * 
 * A modern range slider with visual fill gradient and live value display.
 * 
 * @param {Object} props
 * @param {number} props.min - Minimum value
 * @param {number} props.max - Maximum value
 * @param {number} props.value - Current value
 * @param {Function} props.onChange - Callback when value changes: (value) => void
 * @param {string} props.label - Label text for the slider
 * @param {string} [props.unit=''] - Unit to display after value (e.g., 'px', '%')
 * @param {number} [props.step=1] - Step increment
 * @param {boolean} [props.disabled=false] - Whether the slider is disabled
 */
function EnhancedSlider({ 
  min, 
  max, 
  value, 
  onChange, 
  label, 
  unit = '', 
  step = 1,
  disabled = false 
}) {
  const sliderRef = useRef(null);

  // Calculate percentage for gradient fill
  const percentage = ((value - min) / (max - min)) * 100;

  // Update CSS custom property for gradient
  useEffect(() => {
    if (sliderRef.current) {
      sliderRef.current.style.setProperty('--slider-percentage', `${percentage}%`);
    }
  }, [percentage]);

  const handleChange = (e) => {
    if (!disabled) {
      const newValue = parseFloat(e.target.value);
      onChange(newValue);
    }
  };

  return (
    <div className={`enhanced-slider-container ${disabled ? 'disabled' : ''}`}>
      <div className="slider-header">
        <label className="slider-label">{label}</label>
        <span className="slider-value">
          {value}{unit}
        </span>
      </div>
      <div className="slider-wrapper">
        <input
          ref={sliderRef}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleChange}
          disabled={disabled}
          className="enhanced-slider"
          aria-label={label}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-valuetext={`${value}${unit}`}
        />
      </div>
    </div>
  );
}

export default EnhancedSlider;
