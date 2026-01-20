import { useState, useEffect, useRef } from 'react'
import { BsChatDotsFill, BsX } from 'react-icons/bs'
import { FaRobot, FaPaperPlane } from 'react-icons/fa'
import './index.css'
import API_BASE_URL from '../../config/api'

const AiChatWidget = () => {
    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState([
        {
            id: 1,
            text:
                "Hi! I'm TrendzAI. I know everything about our inventory. Ask me for gift ideas or product details!",
            sender: 'bot',
        },
    ])
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const messagesEndRef = useRef(null)

    const toggleChat = () => setIsOpen(!isOpen)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages, isOpen])

    const handleSend = async () => {
        if (!input.trim()) return

        const userMessage = { id: Date.now(), text: input, sender: 'user' }
        setMessages((prev) => [...prev, userMessage])
        setInput('')
        setIsLoading(true)

        try {
            const response = await fetch(`${API_BASE_URL}/ai/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userMessage.text }),
            })

            const data = await response.json()

            if (response.ok) {
                const botMessage = {
                    id: Date.now() + 1,
                    text: data.reply,
                    sender: 'bot',
                }
                setMessages((prev) => [...prev, botMessage])
            } else {
                throw new Error(data.error_msg || 'Failed to get response')
            }
        } catch (error) {
            const errorMessage = {
                id: Date.now() + 1,
                text: "Sorry, I'm having trouble connecting to my brain right now. 🧠💥",
                sender: 'bot',
                isError: true,
            }
            setMessages((prev) => [...prev, errorMessage])
        } finally {
            setIsLoading(false)
        }
    }

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') handleSend()
    }

    return (
        <div className="ai-widget-container">
            {/* Chat Window */}
            {isOpen && (
                <div className="chat-window">
                    <div className="chat-header">
                        <div className="header-info">
                            <FaRobot className="bot-icon-header" />
                            <div>
                                <h3>TrendzAI</h3>
                                <span className="status-dot"></span>{' '}
                                <span className="status-text">Online</span>
                            </div>
                        </div>
                        <button onClick={toggleChat} className="close-btn">
                            <BsX />
                        </button>
                    </div>

                    <div className="chat-body">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`message ${msg.sender}`}>
                                {msg.sender === 'bot' && (
                                    <div className="bot-avatar">
                                        <FaRobot />
                                    </div>
                                )}
                                <div className="message-content">{msg.text}</div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="message bot">
                                <div className="bot-avatar">
                                    <FaRobot />
                                </div>
                                <div className="typing-indicator">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="chat-input-area">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Ask me anything..."
                            disabled={isLoading}
                        />
                        <button onClick={handleSend} disabled={isLoading || !input.trim()}>
                            <FaPaperPlane />
                        </button>
                    </div>
                </div>
            )}

            {/* Floating Button */}
            <button className={`ai-float-btn ${isOpen ? 'open' : ''}`} onClick={toggleChat}>
                {isOpen ? <BsX className="x-icon" /> : <BsChatDotsFill />}
            </button>
        </div>
    )
}

export default AiChatWidget
