import './FilterPreview.css';

/**
 * FilterPreview Component
 * 
 * Visual preview thumbnails for filter styles.
 * Shows a mini preview of what the filter looks like.
 * 
 * @param {Object} props
 * @param {string} props.filterType - Type of filter: 'glasses', 'beauty', 'fire', 'none'
 * @param {string} [props.style] - Style variant (e.g., 'classic', 'sunglasses' for glasses)
 * @param {boolean} props.isActive - Whether this filter is currently active
 * @param {Function} props.onClick - Callback when preview is clicked
 * @param {string} props.label - Display label for the filter
 */
function FilterPreview({ filterType, style, isActive, onClick, label }) {
  // Get emoji/icon based on filter type and style
  const getFilterIcon = () => {
    if (filterType === 'none') return '🚫';
    if (filterType === 'glasses') {
      switch (style) {
        case 'classic': return '👓';
        case 'sunglasses': return '🕶️';
        case 'round': return '🤓';
        case 'cat-eye': return '😎';
        case 'modern': return '🔷';
        case 'vintage': return '👔';
        default: return '👓';
      }
    }
    if (filterType === 'beauty') return '✨';
    if (filterType === 'fire') return '🔥';
    return '❓';
  };

  // Get background gradient based on filter type
  const getBackgroundStyle = () => {
    if (filterType === 'none') {
      return { background: 'rgba(255, 255, 255, 0.05)' };
    }
    if (filterType === 'glasses') {
      return { background: 'linear-gradient(135deg, rgba(100, 100, 255, 0.2) 0%, rgba(150, 150, 255, 0.1) 100%)' };
    }
    if (filterType === 'beauty') {
      return { background: 'linear-gradient(135deg, rgba(255, 182, 193, 0.2) 0%, rgba(255, 105, 180, 0.1) 100%)' };
    }
    if (filterType === 'fire') {
      return { background: 'linear-gradient(135deg, rgba(255, 69, 0, 0.2) 0%, rgba(255, 140, 0, 0.1) 100%)' };
    }
    return {};
  };

  return (
    <button
      className={`filter-preview ${isActive ? 'active' : ''}`}
      onClick={onClick}
      aria-label={`Select ${label} filter`}
      aria-pressed={isActive}
      style={getBackgroundStyle()}
    >
      <span className="filter-preview-icon" aria-hidden="true">
        {getFilterIcon()}
      </span>
      <span className="filter-preview-label">{label}</span>
      {isActive && (
        <span className="filter-preview-checkmark" aria-hidden="true">✓</span>
      )}
    </button>
  );
}

export default FilterPreview;
