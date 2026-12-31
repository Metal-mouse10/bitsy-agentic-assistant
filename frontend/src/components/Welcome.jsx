const starterPrompts = [
  'Help me plan my day',
  'Summarise my unread emails',
  'What is on my calendar?',
]

function Welcome({ onPromptSelect }) {
  return (
    <div className="welcome">
      <div className="welcome-symbol">✳</div>
      <p className="eyebrow">YOUR PERSONAL PRODUCTIVITY SPACE</p>
      <h1>Good to see you.</h1>
      <p className="welcome-subtitle">What can I help you get done today?</p>

      <div className="prompt-grid">
        {starterPrompts.map((prompt) => (
          <button className="prompt-card" key={prompt} onClick={() => onPromptSelect(prompt)}>
            <span>{prompt}</span><span className="prompt-arrow">↗</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default Welcome
