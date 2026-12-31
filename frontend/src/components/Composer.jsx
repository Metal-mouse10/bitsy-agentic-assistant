function Composer({ message, onMessageChange, onSubmit }) {
  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      event.currentTarget.form.requestSubmit()
    }
  }

  return (
    <div className="composer-wrap">
      <form className="composer" onSubmit={onSubmit}>
        <textarea
          aria-label="Message BITSY"
          placeholder="Ask BITSY anything..."
          rows={1}
          value={message}
          onChange={(event) => onMessageChange(event.target.value)}
          onKeyDown={handleKeyDown}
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
  )
}

export default Composer
