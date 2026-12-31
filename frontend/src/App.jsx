import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Welcome from './components/Welcome'
import MessageList from './components/MessageList'
import Composer from './components/Composer'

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

  return (
    <div className="layout">
      <Sidebar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        onNewChat={startNewChat}
      />

      <main className="main-panel">
        <Topbar activeSection={activeSection} />

        <section className="conversation">
          {messages.length === 0 ? (
            <Welcome onPromptSelect={setMessage} />
          ) : (
            <MessageList messages={messages} />
          )}
        </section>

        <Composer
          message={message}
          onMessageChange={setMessage}
          onSubmit={handleSubmit}
        />
      </main>
    </div>
  )
}

export default App
