/**
 * MessagesPage.jsx
 *
 * Chat interface with a conversation list on the left
 * and message bubbles on the right. Supports sending new messages.
 */

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  getConversationsForUser,
  getMessagesForConversation,
  sendMessage,
  getUserById,
} from '../utils/localStorage';
import { timeAgo } from '../utils/helpers';
import { Send, MessageCircle, ArrowLeft } from 'lucide-react';

export default function MessagesPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConvo, setActiveConvo] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null);

  // Load conversations
  useEffect(() => {
    setConversations(getConversationsForUser(user.id));
  }, [user.id]);

  // Load messages when active conversation changes
  useEffect(() => {
    if (activeConvo) {
      setMessages(getMessagesForConversation(activeConvo.id));
    }
  }, [activeConvo]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConvo) return;

    sendMessage({
      conversationId: activeConvo.id,
      senderId: user.id,
      content: newMessage.trim(),
    });

    setMessages(getMessagesForConversation(activeConvo.id));
    setConversations(getConversationsForUser(user.id));
    setNewMessage('');
  };

  /** Get the "other" participant in a 1:1 conversation */
  const getOtherUser = (convo) => {
    const otherId = convo.participants.find((id) => id !== user.id);
    return getUserById(otherId);
  };

  return (
    <div className="page page--messages">
      <div className="messages-container">
        {/* Conversation list (sidebar) */}
        <div className={`messages-sidebar ${activeConvo ? 'messages-sidebar--hidden-mobile' : ''}`}>
          <h1 className="page-title">Messages</h1>
          {conversations.length === 0 ? (
            <div className="empty-state">
              <MessageCircle size={36} className="empty-state__icon" />
              <p>No conversations yet</p>
            </div>
          ) : (
            <div className="conversation-list">
              {conversations.map((convo) => {
                const other = getOtherUser(convo);
                if (!other) return null;
                return (
                  <div
                    key={convo.id}
                    className={`conversation-item ${activeConvo?.id === convo.id ? 'conversation-item--active' : ''}`}
                    onClick={() => setActiveConvo(convo)}
                  >
                    <img src={other.avatar} alt={other.fullName} className="avatar avatar--md" />
                    <div className="conversation-item__info">
                      <p className="conversation-item__name">{other.fullName}</p>
                      <p className="conversation-item__preview">
                        {convo.lastMessage?.length > 40
                          ? convo.lastMessage.slice(0, 40) + '...'
                          : convo.lastMessage}
                      </p>
                    </div>
                    <span className="conversation-item__time">
                      {timeAgo(convo.lastMessageAt)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Chat panel */}
        <div className={`messages-chat ${!activeConvo ? 'messages-chat--hidden-mobile' : ''}`}>
          {!activeConvo ? (
            <div className="empty-state">
              <MessageCircle size={48} className="empty-state__icon" />
              <p>Select a conversation to start chatting</p>
            </div>
          ) : (
            <>
              {/* Chat header */}
              <div className="chat-header">
                <button
                  className="icon-btn chat-header__back"
                  onClick={() => setActiveConvo(null)}
                  aria-label="Back to conversations"
                >
                  <ArrowLeft size={20} />
                </button>
                {(() => {
                  const other = getOtherUser(activeConvo);
                  return other ? (
                    <div className="chat-header__user">
                      <img src={other.avatar} alt={other.fullName} className="avatar avatar--sm" />
                      <span className="chat-header__name">{other.fullName}</span>
                    </div>
                  ) : null;
                })()}
              </div>

              {/* Messages */}
              <div className="chat-messages">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`chat-bubble ${msg.senderId === user.id ? 'chat-bubble--sent' : 'chat-bubble--received'}`}
                  >
                    <p className="chat-bubble__text">{msg.content}</p>
                    <span className="chat-bubble__time">{timeAgo(msg.createdAt)}</span>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Message input */}
              <form className="chat-input" onSubmit={handleSend}>
                <input
                  type="text"
                  className="chat-input__field"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  maxLength={1000}
                />
                <button
                  type="submit"
                  className="btn btn--primary chat-input__send"
                  disabled={!newMessage.trim()}
                >
                  <Send size={18} />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
