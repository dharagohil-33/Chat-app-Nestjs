import React, { useEffect, useState, useRef } from 'react';
import { Send, MessageCircle } from 'lucide-react';
import api from '../api';
import { useSocket } from '../contexts/SocketContext';

interface Message {
  id?: string;
  _id?: string;
  content: string;
  senderId: string;
  createdAt: string;
}

interface ChatBoxProps {
  conversationId: string | null;
  conversationName: string | null;
}

const ChatBox: React.FC<ChatBoxProps> = ({ conversationId, conversationName }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const { socket } = useSocket();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentUserId = localStorage.getItem('userId');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (!conversationId) return;

    const fetchMessages = async () => {
      try {
        const { data } = await api.get(`/messages/${conversationId}`);
        setMessages(data);
        setTimeout(scrollToBottom, 100);
      } catch (err) {
        console.error(err);
      }
    };

    fetchMessages();

    if (socket) {
      socket.emit('joinRoom', conversationId);

      const handleNewMessage = (message: Message) => {
        setMessages((prev) => [...prev, message]);
        setTimeout(scrollToBottom, 100);
      };

      socket.on('new_message', handleNewMessage);

      return () => {
        socket.emit('leaveRoom', conversationId);
        socket.off('new_message', handleNewMessage);
      };
    }
  }, [conversationId, socket]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !conversationId) return;

    const content = inputValue.trim();
    setInputValue(''); // Optimistic clear

    try {
      // Create message via REST API (this is what the backend expects first usually, 
      // but backend ChatGateway also handles send_message directly.
      // Let's use the REST API first to save it. Wait, the gateway has a send_message 
      // event that creates the message and emits it. I'll use the gateway!
      
      if (socket) {
         socket.emit('send_message', {
           conversationId,
           senderId: currentUserId,
           content
         });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const formatTime = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleTimeString([], options);
  };

  if (!conversationId) {
    return (
      <div className="glass-panel chat-container animate-fade-in" style={{ backgroundColor: 'var(--panel-bg)'}}>
        <div className="chat-empty">
          <MessageCircle size={64} opacity={0.2} />
          <p>Select a conversation to start messaging</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel chat-container animate-fade-in">
      <div className="chat-header">
        <h3 className="conversation-name">{conversationName}</h3>
      </div>

      <div className="chat-messages">
        {messages.map((msg) => {
          const isSent = msg.senderId === currentUserId;
          return (
            <div key={msg._id || msg.id} className={`message-wrapper ${isSent ? 'sent' : 'received'}`}>
              <div className="message-bubble">
                {msg.content}
                <div className="message-time">{formatTime(msg.createdAt)}</div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area">
        <form onSubmit={handleSendMessage} className="chat-form">
          <input
            type="text"
            className="chat-input"
            placeholder="Type your message..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <button type="submit" className="send-btn" disabled={!inputValue.trim()}>
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatBox;
