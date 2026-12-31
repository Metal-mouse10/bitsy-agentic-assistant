function MessageList({ messages }) {
  return (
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
  )
}

export default MessageList
