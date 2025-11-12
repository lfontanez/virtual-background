import { useEffect, useRef } from 'react';
import './TabNavigation.css';

/**
 * TabNavigation Component
 * 
 * A modern tabbed interface with smooth animations and full accessibility support.
 * 
 * @param {Object} props
 * @param {Array} props.tabs - Array of tab objects: [{id: string, label: string, icon?: string}]
 * @param {string} props.activeTab - Currently active tab ID
 * @param {Function} props.onTabChange - Callback when tab changes: (tabId) => void
 */
function TabNavigation({ tabs, activeTab, onTabChange }) {
  const tabRefs = useRef({});
  const indicatorRef = useRef(null);

  // Update indicator position when active tab changes
  useEffect(() => {
    const activeTabElement = tabRefs.current[activeTab];
    const indicator = indicatorRef.current;

    if (activeTabElement && indicator) {
      const { offsetLeft, offsetWidth } = activeTabElement;
      indicator.style.transform = `translateX(${offsetLeft}px)`;
      indicator.style.width = `${offsetWidth}px`;
    }
  }, [activeTab]);

  // Keyboard navigation handler
  const handleKeyDown = (e, currentIndex) => {
    let newIndex = currentIndex;

    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        newIndex = currentIndex > 0 ? currentIndex - 1 : tabs.length - 1;
        break;
      case 'ArrowRight':
        e.preventDefault();
        newIndex = currentIndex < tabs.length - 1 ? currentIndex + 1 : 0;
        break;
      case 'Home':
        e.preventDefault();
        newIndex = 0;
        break;
      case 'End':
        e.preventDefault();
        newIndex = tabs.length - 1;
        break;
      default:
        return;
    }

    const newTab = tabs[newIndex];
    onTabChange(newTab.id);
    
    // Focus the new tab
    setTimeout(() => {
      tabRefs.current[newTab.id]?.focus();
    }, 0);
  };

  return (
    <div className="tab-navigation" role="tablist" aria-label="Settings navigation">
      <div className="tab-list">
        {tabs.map((tab, index) => {
          const isActive = tab.id === activeTab;
          
          return (
            <button
              key={tab.id}
              ref={(el) => (tabRefs.current[tab.id] = el)}
              role="tab"
              aria-selected={isActive}
              aria-controls={`tabpanel-${tab.id}`}
              id={`tab-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              className={`tab-button ${isActive ? 'active' : ''}`}
              onClick={() => onTabChange(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
            >
              {tab.icon && <span className="tab-icon" aria-hidden="true">{tab.icon}</span>}
              <span className="tab-label">{tab.label}</span>
            </button>
          );
        })}
        <div ref={indicatorRef} className="tab-indicator" aria-hidden="true" />
      </div>
    </div>
  );
}

export default TabNavigation;
