import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import ChatBox from '../components/ChatBox';
import { SocketProvider } from '../contexts/SocketContext';
import './Home.css';

const Home = () => {
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [selectedConversationName, setSelectedConversationName] = useState<string | null>(null);

  const handleSelectConversation = (id: string, name: string) => {
    setSelectedConversationId(id);
    setSelectedConversationName(name);
  };

  return (
    <SocketProvider>
      <div className="home-container">
        <Sidebar 
          onSelectConversation={handleSelectConversation} 
          selectedId={selectedConversationId} 
        />
        <ChatBox 
          conversationId={selectedConversationId} 
          conversationName={selectedConversationName} 
        />
      </div>
    </SocketProvider>
  );
};

export default Home;
