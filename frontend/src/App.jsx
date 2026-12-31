import { useState } from 'react'

const starterPrompts = [
  'Help me plan my day',
  'Summarise my unread emails',
  'What is on my calendar?',
]

function App() {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [activeSection, setActiveSection] = useState('Assistant')

  function startNewChat() {
    setMessages([])
    setMessage('')
    setActiveSection('Assistant')
  }

  function handleSubmit(event) {
    event.preventDefault()
    const trimmed = message.trim()
    if (!trimmed) return

    // UI-only for now. The next milestone will send this to the Python API.
    setMessages((current) => [...current, { role: 'user', content: trimmed }])
    setMessage('')
  }

  function usePrompt(prompt) {
    setMessage(prompt)
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">b.</div>
          <span>BITSY</span>
        </div>

        <button className="new-chat" onClick={startNewChat}>
          <span aria-hidden="true">＋</span> New chat
        </button>

        <div className="nav-label">WORKSPACE</div>
        <nav className="navigation" aria-label="Main navigation">
          {[
            ['✳', 'Assistant'],
            ['◷', 'Tasks'],
            ['▤', 'Calendar'],
            ['✉', 'Email'],
          ].map(([icon, label]) => (
            <button
              className={activeSection === label ? 'nav-item active' : 'nav-item'}
              key={label}
              onClick={() => setActiveSection(label)}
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

      <main className="main-panel">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span><span className="slash">/</span><strong>{activeSection}</strong>
          </div>
          <div className="connection-status"><span /> Local preview</div>
        </header>

        <section className="conversation">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-symbol">✳</div>
              <p className="eyebrow">YOUR PERSONAL PRODUCTIVITY SPACE</p>
              <h1>Good to see you.</h1>
              <p className="welcome-subtitle">
                What can I help you get done today?
              </p>

              <div className="prompt-grid">
                {starterPrompts.map((prompt) => (
                  <button className="prompt-card" key={prompt} onClick={() => usePrompt(prompt)}>
                    <span>{prompt}</span><span className="prompt-arrow">↗</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="message-list" aria-live="polite">
              {messages.map((item, index) => (
                <div className="message-row" key={index}>
                  <div className="message-avatar">A</div>
                  <div>
                    <div className="message-author">You</div>
                    <p>{item.content}</p>
                  </div>
                </div>
              ))}
              <p className="preview-note">
                Your message is in the local UI. Backend and AI responses are the next implementation milestone.
              </p>
            </div>
          )}
        </section>

        <div className="composer-wrap">
          <form className="composer" onSubmit={handleSubmit}>
            <textarea
              aria-label="Message BITSY"
              placeholder="Ask BITSY anything..."
              rows={1}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  event.currentTarget.form.requestSubmit()
                }
              }}
            />
            <div className="composer-footer">
              <span className="composer-hint">Enter to send · Shift + Enter for a new line</span>
              <button className="send-button" type="submit" disabled={!message.trim()} aria-label="Send message">
                ↑
              </button>
            </div>
          </form>
          <p className="disclaimer">BITSY can make mistakes. Review important actions before confirming them.</p>
        </div>
      </main>
    </div>
  )
}

export default App
