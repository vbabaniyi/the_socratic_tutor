import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Message } from './types';
import { INITIAL_GREETING } from './constants';
import { sendMessageStream, startChatSession, resetSession } from './services/geminiService';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { GenerateContentResponse } from '@google/genai';
import { GraduationCap, Trash2, Github, Info } from 'lucide-react';
import { Button } from './components/Button';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize chat on mount
  useEffect(() => {
    startChatSession();
    setMessages([{
      id: 'init-1',
      role: 'model',
      text: INITIAL_GREETING,
      timestamp: Date.now()
    }]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleClearChat = useCallback(() => {
    if (window.confirm("Start a new session? This will clear current history.")) {
      resetSession();
      setMessages([{
        id: `init-${Date.now()}`,
        role: 'model',
        text: INITIAL_GREETING,
        timestamp: Date.now()
      }]);
    }
  }, []);

  const handleSendMessage = useCallback(async (text: string) => {
    if (!text.trim()) return;

    const userMsgId = `user-${Date.now()}`;
    const newUserMsg: Message = {
      id: userMsgId,
      role: 'user',
      text: text,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, newUserMsg]);
    setIsLoading(true);

    try {
      const modelMsgId = `model-${Date.now()}`;
      // Add placeholder for streaming
      setMessages(prev => [...prev, {
        id: modelMsgId,
        role: 'model',
        text: '',
        timestamp: Date.now(),
      }]);

      const streamResult = await sendMessageStream(text);
      
      let fullText = '';
      
      for await (const chunk of streamResult) {
        const c = chunk as GenerateContentResponse;
        const chunkText = c.text;
        
        if (chunkText) {
          fullText += chunkText;
          setMessages(prev => prev.map(msg => 
            msg.id === modelMsgId 
              ? { ...msg, text: fullText }
              : msg
          ));
        }
      }

    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, {
        id: `error-${Date.now()}`,
        role: 'model',
        text: "I'm having trouble thinking right now. Please try again.",
        timestamp: Date.now(),
        isError: true
      }]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      
      {/* Header */}
      <header className="flex-none bg-white border-b border-slate-200 px-4 py-3 shadow-sm z-10">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-brand-100 p-2 rounded-lg text-brand-600">
              <GraduationCap size={24} />
            </div>
            <div>
              <h1 className="font-bold text-slate-800 text-lg leading-tight">Socratic Tutor</h1>
              <p className="text-xs text-slate-500">Guided learning, step by step</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
             {/* Info Tooltip/Modal could go here, for now just a simple clear button */}
            <Button variant="ghost" onClick={handleClearChat} title="Clear Chat">
              <Trash2 size={20} />
            </Button>
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto px-4 py-6 scroll-smooth">
        <div className="max-w-3xl mx-auto flex flex-col gap-6 pb-4">
          
          {messages.length === 0 && (
            <div className="text-center text-slate-400 mt-20">
              <GraduationCap size={48} className="mx-auto mb-4 opacity-50" />
              <p>Start by asking a question.</p>
            </div>
          )}

          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}

          {/* Loading Indicator (if no partial content yet) */}
          {isLoading && messages[messages.length - 1]?.role === 'user' && (
            <div className="flex justify-start animate-pulse">
              <div className="bg-white border border-slate-100 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-2">
                <div className="w-2 h-2 bg-brand-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-brand-400 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-brand-400 rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} className="h-4" />
        </div>
      </main>

      {/* Input Area */}
      <footer className="flex-none z-10">
        <ChatInput onSend={handleSendMessage} disabled={isLoading} />
        {/* Footer Note about deployment */}
        <div className="bg-slate-50 border-t border-slate-100 py-2 text-center">
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noreferrer" 
              className="text-[10px] text-slate-400 hover:text-brand-600 inline-flex items-center gap-1 transition-colors"
            >
              <Github size={10} /> Open Source. Deploy freely on Vercel or Netlify.
            </a>
        </div>
      </footer>
    </div>
  );
};

export default App;
