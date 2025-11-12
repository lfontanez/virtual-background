import './ToggleSwitch.css';

/**
 * ToggleSwitch Component
 * 
 * A modern toggle switch to replace traditional checkboxes.
 * Fully accessible with keyboard support and ARIA attributes.
 * 
 * @param {Object} props
 * @param {boolean} props.checked - Whether the toggle is on/off
 * @param {Function} props.onChange - Callback when toggle changes: (checked) => void
 * @param {string} props.label - Label text for the toggle
 * @param {boolean} [props.disabled=false] - Whether the toggle is disabled
 * @param {string} [props.id] - Optional ID for the input element
 */
function ToggleSwitch({ checked, onChange, label, disabled = false, id }) {
  const handleChange = (e) => {
    if (!disabled) {
      onChange(e.target.checked);
    }
  };

  const handleKeyDown = (e) => {
    if (disabled) return;
    
    // Allow Space and Enter to toggle
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      onChange(!checked);
    }
  };

  const toggleId = id || `toggle-${label.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <div className={`toggle-switch-container ${disabled ? 'disabled' : ''}`}>
      <label htmlFor={toggleId} className="toggle-switch-label">
        <span className="toggle-label-text">{label}</span>
        <div className="toggle-switch-wrapper">
          <input
            id={toggleId}
            type="checkbox"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            checked={checked}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            className="toggle-switch-input"
          />
          <span className="toggle-switch-slider" aria-hidden="true">
            <span className="toggle-switch-thumb" />
          </span>
        </div>
      </label>
    </div>
  );
}

export default ToggleSwitch;
