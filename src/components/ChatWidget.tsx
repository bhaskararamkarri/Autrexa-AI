import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Loader2, Bot, User, RotateCcw } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface Message {
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}

const SYSTEM_INSTRUCTION = `You are Nexus AI, a helpful and sophisticated support assistant for Nexus. 
Nexus is an AI-powered automation engine that focuses on high-performance lead generation, 
customer support automation, and business logic optimization.
Be professional, concise, and futuristic. 
If asked about services, mention our AI Agents like 'Marketing Maestro', 'Support Sage', and 'Lead Legend'.
If asked about pricing, point them to the pricing section.`;

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('nexus_chat_history');
      if (saved) return JSON.parse(saved);
    }
    return [{ role: 'model', text: 'Hello! I am Nexus AI. How can I help you automate your success today?' }];
  });
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatInstance = useRef<any>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('nexus_chat_history', JSON.stringify(messages.filter(m => !m.isError)));
    }
    scrollToBottom();
  }, [messages, isLoading]);

  const initChat = (history?: Message[]) => {
    if (!chatInstance.current && process.env.GEMINI_API_KEY) {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const formattedHistory = history?.filter(m => !m.isError)?.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      })) || [];

      chatInstance.current = ai.chats.create({
        model: "gemini-3-flash-preview",
        history: formattedHistory,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });
    }
  };

  const handleClear = () => {
    const defaultMsg: Message[] = [{ role: 'model', text: 'Hello! I am Nexus AI. How can I help you automate your success today?' }];
    setMessages(defaultMsg);
    localStorage.removeItem('nexus_chat_history');
    chatInstance.current = null;
    initChat(defaultMsg);
  };

  const handleSend = async (retryText?: string) => {
    const textToSend = retryText || input;
    if (!textToSend.trim() || isLoading) return;

    if (!retryText) {
      setInput('');
      const newMessages = [...messages, { role: 'user', text: textToSend as string }];
      setMessages(newMessages as any);
    } else {
      setMessages(prev => prev.filter(m => !m.isError));
    }
    
    setIsLoading(true);

    try {
      if (!chatInstance.current) {
        initChat(messages.filter(m => !m.isError));
      }

      if (chatInstance.current) {
        const response = await chatInstance.current.sendMessage({ message: textToSend });
        setMessages(prev => [...prev.filter(m => !m.isError), { role: 'model', text: response.text }]);
      } else {
        // Fallback if API key is missing or initialization failed
        await new Promise(resolve => setTimeout(resolve, 1500));
        setMessages(prev => [...prev.filter(m => !m.isError), { role: 'model', text: "I'm currently in demo mode. Please configure the AI engine to enable full intelligence." }]);
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev.filter(m => !m.isError), { role: 'model', text: "I encountered an error connecting to the AI core. Please try again.", isError: true }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen && !chatInstance.current) initChat(messages);
        }}
        className="fixed bottom-8 right-8 z-50 w-16 h-16 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-2xl shadow-indigo-500/40 hover:bg-indigo-500 transition-colors"
      >
        {isOpen ? <X size={28} /> : <MessageSquare size={28} />}
        
        {/* Notification Dot */}
        {!isOpen && (
          <span className="absolute top-0 right-0 w-4 h-4 bg-emerald-500 border-2 border-[#020203] rounded-full" />
        )}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-28 right-8 z-50 w-[350px] md:w-[400px] h-[500px] bg-background-app text-text-app border border-black/5 dark:border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col transition-colors duration-300"
          >
            {/* Header */}
            <div className="p-6 bg-gradient-to-r from-indigo-600 to-indigo-900 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <Bot size={24} className="text-white" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Nexus Support AI</h4>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[10px] text-emerald-300 font-bold uppercase tracking-widest">Online</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleClear}
                  className="p-1 px-2 text-[10px] font-bold text-white/50 hover:text-white border border-white/10 rounded-lg hover:bg-white/10 transition-all uppercase tracking-widest"
                >
                  Clear
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="text-white/50 hover:text-white transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] scroll-smooth">
              {messages.map((msg, i) => (
                <motion.div 
                  key={i} 
                  layout
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    {/* Avatar */}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg ${
                      msg.role === 'user' 
                        ? 'bg-gradient-to-br from-indigo-500 to-indigo-700 text-white' 
                        : 'bg-slate-100 dark:bg-[#1a1a24] border border-black/5 dark:border-white/10 text-indigo-500 dark:text-indigo-400'
                    }`}>
                      {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                    </div>

                    {/* Message Bubble */}
                    <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                      <div className={`p-4 rounded-2xl text-xs leading-relaxed shadow-sm transition-all ${
                        msg.role === 'user' 
                          ? 'bg-indigo-600 text-white rounded-tr-none ring-1 ring-white/10' 
                          : msg.isError
                            ? 'bg-red-500/10 text-red-500 dark:text-red-400 border border-red-500/20 rounded-tl-none'
                            : 'bg-slate-100 dark:bg-[#1a1a24] text-slate-700 dark:text-slate-300 border border-black/5 dark:border-white/5 rounded-tl-none ring-1 ring-black/5 dark:ring-white/5'
                      }`}>
                        {msg.text}
                        {msg.isError && (
                          <button
                            onClick={() => {
                              const lastUserMsg = messages.slice().reverse().find(m => m.role === 'user');
                              if (lastUserMsg) handleSend(lastUserMsg.text);
                            }}
                            className="mt-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-red-500 hover:text-red-400 bg-white/5 hover:bg-white/10 py-1.5 px-3 rounded-lg transition-colors border border-red-500/20"
                          >
                            <RotateCcw size={12} /> Retry
                          </button>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-500 mt-1 uppercase tracking-tighter font-medium px-1">
                        {msg.role === 'user' ? 'You' : msg.isError ? 'Error' : 'Nexus AI'}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <motion.div 
                  layout
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3, ease: 'easeOut', delay: 0.1 }}
                  className="flex justify-start"
                >
                  <div className="flex gap-3 max-w-[85%]">
                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-[#1a1a24] border border-black/5 dark:border-white/10 flex items-center justify-center text-indigo-500 dark:text-indigo-400">
                      <Bot size={14} />
                    </div>
                    <div className="flex flex-col items-start">
                      <div className="p-4 rounded-2xl bg-slate-100 dark:bg-[#1a1a24] text-slate-700 dark:text-slate-300 border border-black/5 dark:border-white/5 rounded-tl-none flex items-center gap-3">
                        <div className="flex gap-1">
                          <motion.span 
                            animate={{ y: [0, -5, 0], opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 1, repeat: Infinity, ease: "easeInOut", delay: 0 }}
                            className="w-1.5 h-1.5 bg-indigo-500 rounded-full" 
                          />
                          <motion.span 
                            animate={{ y: [0, -5, 0], opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 1, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
                            className="w-1.5 h-1.5 bg-indigo-500 rounded-full" 
                          />
                          <motion.span 
                            animate={{ y: [0, -5, 0], opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 1, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
                            className="w-1.5 h-1.5 bg-indigo-500 rounded-full" 
                          />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400/80">nexus is thinking</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-black/40 border-t border-white/5">
              <div className="relative">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask Nexus anything..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-all"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-indigo-400 hover:text-indigo-300 disabled:text-slate-600 transition-colors"
                >
                  <Send size={18} />
                </button>
              </div>
              <p className="text-[8px] text-center text-slate-600 mt-3 uppercase tracking-tighter">
                Powered by Gemini 3 Flash · Nexus Automation Core
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
