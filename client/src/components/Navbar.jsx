import React from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  Sparkles, 
  CheckSquare, 
  BarChart3, 
  Plus, 
  GraduationCap,
  Wifi,
  WifiOff
} from 'lucide-react';

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  onOpenSubjectModal, 
  onOpenTaskModal,
  apiOnline 
}) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'subjects', label: 'Subjects', icon: BookOpen },
    { id: 'planner', label: 'Smart Planner', icon: Sparkles, highlight: true },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'progress', label: 'Progress', icon: BarChart3 }
  ];

  return (
    <header className="navbar-container">
      <div className="navbar-content">
        {/* Brand / Logo */}
        <div className="navbar-brand" onClick={() => setActiveTab('dashboard')} style={{ cursor: 'pointer' }}>
          <div className="brand-icon-wrapper">
            <GraduationCap className="brand-icon" size={24} />
          </div>
          <div className="brand-text">
            <div className="brand-title">
              <span>Study</span><span className="brand-highlight">Flow</span>
            </div>
            <span className="brand-subtitle">Smart Study Planner</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="nav-links">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`nav-tab-btn ${isActive ? 'active' : ''} ${item.highlight ? 'nav-tab-highlight' : ''}`}
              >
                <Icon size={18} className="nav-icon" />
                <span>{item.label}</span>
                {item.highlight && <span className="smart-badge-dot" />}
              </button>
            );
          })}
        </nav>

        {/* Right side status & action buttons */}
        <div className="navbar-actions">
          {/* API Health Indicator */}
          <div className={`api-status-pill ${apiOnline ? 'status-online' : 'status-offline'}`} title={apiOnline ? 'Backend Connected' : 'Connecting to Backend...'}>
            {apiOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
            <span className="api-status-text">{apiOnline ? 'Live API' : 'Connecting...'}</span>
          </div>

          {/* Quick Add Subject */}
          <button 
            className="btn btn-secondary btn-sm"
            onClick={onOpenSubjectModal}
            title="Add a new subject"
          >
            <Plus size={16} />
            <span>New Subject</span>
          </button>
        </div>
      </div>
    </header>
  );
}
