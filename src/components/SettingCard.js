import './SettingCard.css';

/**
 * SettingCard Component
 * 
 * A glassmorphism card wrapper for grouping related settings.
 * 
 * @param {Object} props
 * @param {string} props.title - Card title
 * @param {string} [props.description] - Optional description text
 * @param {string} [props.icon] - Optional emoji or icon
 * @param {React.ReactNode} props.children - Card content
 */
function SettingCard({ title, description, icon, children }) {
  return (
    <div className="setting-card">
      <div className="setting-card-header">
        {icon && <span className="setting-card-icon" aria-hidden="true">{icon}</span>}
        <div className="setting-card-title-group">
          <h3 className="setting-card-title">{title}</h3>
          {description && <p className="setting-card-description">{description}</p>}
        </div>
      </div>
      <div className="setting-card-content">
        {children}
      </div>
    </div>
  );
}

export default SettingCard;
