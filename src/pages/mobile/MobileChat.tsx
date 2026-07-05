import React, { useState } from 'react';
import { Send, Bot, User } from 'lucide-react';
import { useAuth } from '../../App';

export const MobileChat = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<{id: number, type: string, text: string}[]>([]);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;
    
    // Add user message
    const userMsg = { id: Date.now(), type: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // Simulate bot response
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        type: 'bot',
        text: 'Currently, I am not connected to the real AI backend in this mobile view demo.'
      }]);
    }, 1000);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)]">
      <div className="bg-white p-4 shadow-sm z-10">
        <h2 className="font-bold text-slate-900 flex items-center gap-2">
          <Bot className="text-blue-600" /> AI Assistant
        </h2>
        <p className="text-xs text-slate-500">Ask about products, loans, or your account.</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center text-slate-400 py-12 text-sm">
            <Bot className="mx-auto text-slate-200 mb-2" size={32} />
            No messages yet. Say hello!
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-3 rounded-2xl flex items-start gap-2 ${
                msg.type === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none' 
                  : 'bg-white border border-slate-100 text-slate-800 rounded-tl-none shadow-sm'
              }`}>
                {msg.type === 'bot' && <Bot size={16} className="mt-1 flex-shrink-0 text-blue-600" />}
                <p className="text-sm">{msg.text}</p>
                {msg.type === 'user' && <User size={16} className="mt-1 flex-shrink-0 text-blue-200" />}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-4 bg-white border-t border-slate-100 pb-20">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your message..."
            className="flex-1 bg-slate-100 border-transparent focus:border-blue-500 focus:bg-white focus:ring-0 rounded-full px-4 py-3 text-sm"
          />
          <button 
            onClick={handleSend}
            className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors"
          >
            <Send size={18} className="ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
};
