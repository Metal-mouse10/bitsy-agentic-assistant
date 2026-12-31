function Topbar({ activeSection }) {
  return (
    <header className="topbar">
      <div className="breadcrumb">
        <span>Workspace</span><span className="slash">/</span><strong>{activeSection}</strong>
      </div>
      <div className="connection-status"><span /> Local preview</div>
    </header>
  )
}

export default Topbar
