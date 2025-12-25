
import React, { useState, useRef, useEffect } from 'react';
import { Message, Role } from './types';
import { geminiService } from './services/geminiService';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: "Haye saaxiib! 😊 Magacaygu waa Nasiye. Haddii aad dareemayso murug, ama aad u baahan tahay qof kula hadla, halkan ayaan kuu joogaa. Sidee maanta dareemaysaa?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (text?: string) => {
    const messageText = text || input;
    if (!messageText.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      text: messageText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const responseText = await geminiService.sendMessage(messageText, messages);
      const aiMessage: Message = {
        role: 'model',
        text: responseText,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage: Message = {
        role: 'model',
        text: "Raali ahoow, cilad farsamo ayaa dhacday. Fadlan dib u tijaabi saaxiib. ✨",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestions = [
    { label: "Kaftan ii sheeg 😂", icon: "face-laugh-squint" },
    { label: "Talo isii 💡", icon: "lightbulb" },
    { label: "Dhiirigelin isii ✨", icon: "star" },
    { label: "Yaa ku sameeyay? 🤔", icon: "user-gear" }
  ];

  return (
    <div className="flex items-center justify-center h-full w-full p-4 md:p-8">
      <div className="w-full max-w-2xl h-[90vh] glass rounded-3xl shadow-2xl flex flex-col overflow-hidden relative border border-white/30">
        
        {/* Header */}
        <div className="p-6 border-b border-white/20 flex items-center justify-between bg-white/5">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-yellow-400 to-orange-500 flex items-center justify-center text-white shadow-lg floating">
              <i className="fas fa-robot text-xl"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Nasiye AI</h1>
              <p className="text-xs text-white/70 flex items-center">
                <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                Saaxiibkaaga farxadda
              </p>
            </div>
          </div>
          <button className="text-white/60 hover:text-white transition-colors">
            <i className="fas fa-ellipsis-v text-lg"></i>
          </button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 chat-scroll space-y-6">
          {messages.map((msg, idx) => (
            <div 
              key={idx} 
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
            >
              <div 
                className={`max-w-[85%] px-5 py-3 rounded-2xl text-sm md:text-base shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-tr-none' 
                    : 'bg-white/90 text-gray-800 rounded-tl-none border border-white'
                }`}
              >
                {msg.text}
                <div className={`text-[10px] mt-1 opacity-60 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white/20 px-5 py-3 rounded-2xl rounded-tl-none flex space-x-2">
                <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Suggestions */}
        {messages.length < 5 && (
          <div className="px-6 py-2 flex overflow-x-auto space-x-3 no-scrollbar pb-4">
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => handleSend(s.label)}
                className="whitespace-nowrap bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs px-4 py-2 rounded-full transition-all flex items-center"
              >
                <i className={`fas fa-${s.icon} mr-2`}></i>
                {s.label}
              </button>
            ))}
          </div>
        )}

        {/* Input Area */}
        <div className="p-6 bg-white/5 border-t border-white/20">
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="flex items-center space-x-4 bg-white/10 rounded-2xl p-2 pl-4 border border-white/20"
          >
            <input 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Halkan wax ku qor saaxiib..."
              className="flex-1 bg-transparent border-none outline-none text-white placeholder-white/50 py-2"
            />
            <button 
              type="submit"
              disabled={!input.trim() || isLoading}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                input.trim() && !isLoading 
                  ? 'bg-gradient-to-r from-orange-400 to-pink-500 text-white shadow-lg scale-105' 
                  : 'bg-white/10 text-white/30'
              }`}
            >
              <i className="fas fa-paper-plane"></i>
            </button>
          </form>
          <p className="text-[10px] text-center text-white/40 mt-3">
            Waxaa lagu dhisay jacayl iyo ✨ AI 
          </p>
        </div>
      </div>
    </div>
  );
};

export default App;
