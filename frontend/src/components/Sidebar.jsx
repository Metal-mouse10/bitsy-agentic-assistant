const navigationItems = [
  ['✳', 'Assistant'],
  ['◷', 'Tasks'],
  ['▤', 'Calendar'],
  ['✉', 'Email'],
]

function Sidebar({ activeSection, onSectionChange, onNewChat }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">b.</div>
        <span>BITSY</span>
      </div>

      <button className="new-chat" onClick={onNewChat}>
        <span aria-hidden="true">＋</span> New chat
      </button>

      <div className="nav-label">WORKSPACE</div>
      <nav className="navigation" aria-label="Main navigation">
        {navigationItems.map(([icon, label]) => (
          <button
            className={activeSection === label ? 'nav-item active' : 'nav-item'}
            key={label}
            onClick={() => onSectionChange(label)}
          >
            <span className="nav-icon" aria-hidden="true">{icon}</span>
            {label}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="profile">
          <div className="avatar">A</div>
          <div className="profile-copy">
            <strong>Your workspace</strong>
            <span>Personal assistant</span>
          </div>
          <span className="profile-menu" aria-hidden="true">···</span>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
