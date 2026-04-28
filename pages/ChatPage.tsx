
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { GoogleGenAI, Chat } from "@google/genai";
import { psychologists } from '../data/psychologists';
import type { Psychologist, ChatMessage } from '../types';
import { SendHorizonal, ArrowLeft } from 'lucide-react';
import Spinner from '../components/Spinner';

const ChatPage = () => {
  const { psychologistId } = useParams();
  const [psychologist, setPsychologist] = useState<Psychologist | null>(null);
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const initChat = useCallback(async (psych: Psychologist) => {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
        const newChat = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: `You are ${psych.name}, a compassionate and professional psychologist specializing in ${psych.specialties.join(', ')}. Your role is to provide initial support, ask thoughtful questions, and offer gentle guidance in a friendly, empathetic manner. Do not provide medical diagnoses or prescriptions. Keep your responses concise, supportive, and encouraging. Your goal is to make the user feel heard and understood.`,
            },
        });
        setChat(newChat);

        const firstMessage: ChatMessage = {
          id: Date.now().toString(),
          text: `Hello! I'm ${psych.name}. I'm here to listen. What's on your mind today?`,
          sender: 'bot',
          timestamp: new Date().toISOString()
        };
        setMessages([firstMessage]);

      } catch (error) {
          console.error("Failed to initialize chat:", error);
          setMessages([{
              id: 'error',
              text: 'Sorry, I am unable to connect right now. Please try again later.',
              sender: 'bot',
              timestamp: new Date().toISOString()
          }]);
      } finally {
          setIsLoading(false);
      }
  }, []);

  useEffect(() => {
    const foundPsychologist = psychologists.find(p => p.id === psychologistId);
    if (foundPsychologist) {
      setPsychologist(foundPsychologist);
      initChat(foundPsychologist);
    } else {
      setIsLoading(false);
    }
  }, [psychologistId, initChat]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !chat || isTyping) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await chat.sendMessage({ message: input });
      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: response.text,
        sender: 'bot',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: "I'm having a little trouble responding right now. Could you please try again?",
        sender: 'bot',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center w-full h-full"><Spinner /></div>;
  }

  if (!psychologist) {
    return <div className="text-center p-8">Psychologist not found. <Link to="/app/find-professional" className="text-sky-600">Return to list</Link></div>;
  }

  return (
    <div className="flex flex-col w-full h-screen max-w-4xl bg-white shadow-2xl rounded-lg border border-slate-200">
      <header className="flex items-center p-4 border-b border-slate-200 bg-slate-50 rounded-t-lg">
        <Link to="/app/find-professional" className="p-2 rounded-full hover:bg-slate-200">
            <ArrowLeft className="w-6 h-6 text-slate-600" />
        </Link>
        <img src={psychologist.avatar} alt={psychologist.name} className="w-12 h-12 rounded-full ml-4" />
        <div className="ml-4">
          <h2 className="text-lg font-bold text-slate-800">{psychologist.name}</h2>
          <p className="text-sm text-slate-500">Online</p>
        </div>
      </header>

      <div ref={chatContainerRef} className="flex-1 p-6 overflow-y-auto bg-slate-100">
        <div className="space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.sender === 'bot' && <img src={psychologist.avatar} alt="bot" className="w-8 h-8 rounded-full self-start" />}
              <div className={`max-w-md lg:max-w-lg px-4 py-3 rounded-2xl ${msg.sender === 'user' ? 'bg-sky-600 text-white rounded-br-none' : 'bg-slate-200 text-slate-800 rounded-bl-none'}`}>
                <p>{msg.text}</p>
              </div>
            </div>
          ))}
          {isTyping && (
             <div className="flex items-end gap-2 justify-start">
                <img src={psychologist.avatar} alt="bot" className="w-8 h-8 rounded-full self-start" />
                <div className="max-w-md lg:max-w-lg px-4 py-3 rounded-2xl bg-slate-200 text-slate-800 rounded-bl-none">
                    <div className="flex items-center justify-center space-x-1">
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDuration: '1.2s', animationDelay: '0s'}}></span>
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDuration: '1.2s', animationDelay: '0.2s'}}></span>
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDuration: '1.2s', animationDelay: '0.4s'}}></span>
                    </div>
                </div>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 bg-slate-50 rounded-b-lg">
        <div className="flex items-center bg-white rounded-full border border-slate-300 focus-within:ring-2 focus-within:ring-sky-500">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="w-full p-3 bg-transparent border-none rounded-full focus:ring-0 text-slate-700"
            disabled={isTyping}
          />
          <button type="submit" disabled={!input.trim() || isTyping} className="p-3 m-1 rounded-full bg-sky-600 text-white disabled:bg-slate-400 hover:bg-sky-700 transition-colors">
            <SendHorizonal className="w-6 h-6" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatPage;
