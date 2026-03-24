import React, { useEffect, useState } from 'react';
import { MessageSquare, Plus, LogOut, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

interface Conversation {
  id?: string;
  _id?: string;
  name?: string;
  isGroup?: boolean;
  type?: string;
  participants: any[]; // Depending on backend response
}

interface SidebarProps {
  onSelectConversation: (id: string, name: string) => void;
  selectedId: string | null;
}

const Sidebar: React.FC<SidebarProps> = ({ onSelectConversation, selectedId }) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const navigate = useNavigate();
  const username = localStorage.getItem('name') || localStorage.getItem('username') || 'User';

  const fetchConversations = async () => {
    try {
      const { data } = await api.get('/conversations');
      const uniqueConversations: Conversation[] = [];
      const seenParticipants = new Set<string>();
      
      data.forEach((conv: any) => {
        const isGroup = conv.type === 'group' || conv.isGroup;
        if (isGroup) {
          uniqueConversations.push(conv);
        } else {
          const currentUserId = localStorage.getItem('userId');
          const otherParticipant = conv.participants.find((p: any) => {
             const pId = p._id || p.id || p;
             return pId.toString() !== currentUserId;
          });
          const otherId = otherParticipant ? (otherParticipant._id || otherParticipant.id || otherParticipant).toString() : null;
          
          if (otherId && !seenParticipants.has(otherId)) {
            seenParticipants.add(otherId);
            uniqueConversations.push(conv);
          } else if (!otherId) {
            uniqueConversations.push(conv);
          }
        }
      });
      setConversations(uniqueConversations);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const handleSearchChange = async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    try {
      const { data } = await api.get(`/users/search?q=${query}`);
      setSearchResults(data);
    } catch (err) {
      console.error('Failed to search users', err);
    }
  };

  const handleUserSelect = async (user: any) => {
    const participantId = user._id || user.id;
    if (!participantId) return;

    // Check if a direct conversation already exists
    const existingConv = conversations.find(c => {
      const isGroup = c.type === 'group' || c.isGroup;
      return !isGroup && c.participants.some(p => {
        const pId = p._id || p.id || p;
        return pId.toString() === participantId.toString();
      });
    });

    if (existingConv) {
      const cid = existingConv._id || existingConv.id;
      if (cid) {
        onSelectConversation(cid, getConversationName(existingConv));
        setIsSearching(false);
        setSearchQuery('');
        setSearchResults([]);
        return;
      }
    }

    // Otherwise create a new conversation
    try {
      await api.post('/conversations', { 
        participants: [participantId]
      });
      await fetchConversations();
      setIsSearching(false);
      setSearchQuery('');
      setSearchResults([]);
    } catch (err) {
      console.error('Failed to create conversation', err);
      alert('Failed to create conversation. Please try again.');
    }
  };

  const getConversationName = (conv: Conversation) => {
    if (conv.name) return conv.name;
    
    const currentUserId = localStorage.getItem('userId');
    const otherParticipant = conv.participants.find((p: any) => {
      const pId = p._id || p.id || p;
      return pId.toString() !== currentUserId;
    });

    if (otherParticipant && otherParticipant.name) {
      return otherParticipant.name;
    }

    const cid = conv._id || conv.id;
    // Attempt to fallback to chat ID
    return 'Chat ' + (cid ? cid.slice(0, 4) : '????');
  };

  return (
    <div className="glass-panel sidebar animate-fade-in">
      <div className="sidebar-header">
        <div className="sidebar-brand">
          <MessageSquare size={24} color="var(--accent-primary)" />
          <span>VibeChat</span>
        </div>
        <button className="btn-icon" onClick={() => setIsSearching(!isSearching)} title="New Chat">
          <Plus size={20} />
        </button>
      </div>

      {isSearching && (
        <div className="search-container">
          <input 
            type="text" 
            className="search-input" 
            placeholder="Search name or email..." 
            value={searchQuery}
            autoFocus
            onChange={(e) => handleSearchChange(e.target.value)}
          />
          <button className="btn-icon" onClick={() => { setIsSearching(false); setSearchQuery(''); setSearchResults([]); }}><X size={16} /></button>
          {searchResults.length > 0 && (
            <div className="search-dropdown">
              {searchResults.map((user) => (
                <div key={user._id || user.id} className="search-result-item" onClick={() => handleUserSelect(user)}>
                  <div className="avatar" style={{width: 32, height: 32, fontSize: '0.9rem'}}>{user.name.charAt(0).toUpperCase()}</div>
                  <div className="conversation-info">
                    <div className="conversation-name">{user.name}</div>
                    <div className="conversation-preview">{user.email}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="conversations-list">
        {conversations.length === 0 ? (
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center', marginTop: '1rem' }}>
            No conversations yet.
          </div>
        ) : (
          conversations.map((conv) => {
            const cid = conv._id || conv.id || '';
            return (
            <div
              key={cid}
              className={`conversation-item ${selectedId === cid ? 'active' : ''}`}
              onClick={() => onSelectConversation(cid, getConversationName(conv))}
            >
              <div className="avatar">
                {getConversationName(conv).charAt(0).toUpperCase()}
              </div>
              <div className="conversation-info">
                <div className="conversation-name">{getConversationName(conv)}</div>
                <div className="conversation-preview">Click to view messages</div>
              </div>
            </div>
            );
          })
        )}
      </div>

      <div className="user-profile">
        <div className="user-info">
          <div className="avatar" style={{ background: 'var(--accent-primary)', color: '#0b0c10', fontSize: '1rem', width: '36px', height: '36px' }}>
            {username.charAt(0).toUpperCase()}
          </div>
          <div className="user-name">{username}</div>
        </div>
        <button className="btn-icon" onClick={handleLogout} title="Logout">
          <LogOut size={18} />
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
