import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Send, LogOut } from 'lucide-react';
import { sendMessage, listenToMessages } from '../services/db';
import { triggerAgentResponse } from '../services/agent';
import { t } from '../services/i18n';
import type { Lang } from '../services/i18n';

interface ChatInterfaceProps {
  user: { name: string; phone: string; chatId: string };
  onLogout: () => void;
  lang: Lang;
}

export default function ChatInterface({ user, onLogout, lang }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<any[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isAgentTyping, setIsAgentTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // ✅ ÚNICO useEffect correcto
  useEffect(() => {
    const unsubscribe = listenToMessages(user.chatId, (msgs) => {
      setMessages(msgs);

      if (msgs.length > 0) {
        const lastMsg = msgs[msgs.length - 1];

        if (lastMsg.role === 'user') {
          setIsAgentTyping(true);
        } else {
          setTimeout(() => setIsAgentTyping(false), 500);
        }
      }

      // Greeting inicial
      if (msgs.length === 0) {
        setIsAgentTyping(true);

        setTimeout(() => {
          const greetingText = lang === 'es'
            ? `Hola ${user.name}, soy el asistente de IA de Block021. ¿En qué te puedo ayudar hoy?`
            : `Hi ${user.name}, I'm the Block021 AI assistant. How can I help you today?`;

          sendMessage(user.chatId, 'agent', greetingText);
        }, 1200);
      }
    });

    return () => unsubscribe();
  }, [user.chatId, lang]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAgentTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const msg = inputValue.trim();
    setInputValue('');

    await sendMessage(user.chatId, 'user', msg);
    setIsAgentTyping(true);
    triggerAgentResponse(user.chatId, msg, user.name);
  };

  const handleQuickQuestion = async (question: string) => {
    await sendMessage(user.chatId, 'user', question);
    setIsAgentTyping(true);
    triggerAgentResponse(user.chatId, question, user.name);
  };

  const getUserInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  // ✅ sugerencias optimizadas
  const getSuggestions = () => {
    if (messages.length <= 1) {
      return lang === 'es'
        ? [
          "Quiero cotizar un proyecto",
          "¿Qué servicios ofrecen?",
          "Necesito una app",
          "Quiero mejorar mi sitio web"
        ]
        : [
          "I want to quote a project",
          "What services do you offer?",
          "I need an app",
          "Improve my website"
        ];
    }

    const lastAgentMessage =
      [...messages].reverse().find(m => m.role === 'agent')?.content?.toLowerCase() || "";

    if (lastAgentMessage.includes("proyecto")) {
      return ["Es una página web", "Es una app", "Es un sistema interno"];
    }

    if (lastAgentMessage.includes("nuevo") || lastAgentMessage.includes("existente")) {
      return ["Es un proyecto nuevo", "Ya tengo algo y quiero mejorarlo"];
    }

    if (lastAgentMessage.includes("cotización") || lastAgentMessage.includes("llamada")) {
      return ["Prefiero una llamada", "Envíame la cotización", "Quiero agendar ahora"];
    }

    return [];
  };

  const suggestions = getSuggestions();

  const renderRichText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);

    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-semibold text-gray-900">
            {part.slice(2, -2)}
          </strong>
        );
      }

      return (
        <span key={i}>
          {part.split('\n').map((line, j) => (
            <React.Fragment key={`${i}-${j}`}>
              {line}
              {j < part.split('\n').length - 1 && <br />}
            </React.Fragment>
          ))}
        </span>
      );
    });
  };

  const showCTA = messages.some(m =>
    m.content?.toLowerCase().includes("llamada")
  );

  return (
    <div className="flex-1 flex flex-col h-full bg-white">

      {/* HEADER */}
      <header className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary-50 rounded-full flex items-center justify-center text-primary-600">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-gray-900 font-medium">{t(lang, 'agent_name')}</h2>
            <p className="text-xs text-gray-500 flex items-center">
              <span className="w-2 h-2 rounded-full bg-green-500 mr-2"></span>
              {t(lang, 'online')}
            </p>
          </div>
        </div>
        <button onClick={onLogout} className="text-gray-400 hover:text-gray-600 p-2">
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      {/* CHAT */}
      <main className="flex-1 overflow-y-auto p-6 space-y-8">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'agent' ? (
                <div className="flex space-x-4 max-w-[85%]">
                  <div className="w-8 h-8 rounded-full bg-primary-50 flex items-center justify-center text-primary-600 mt-1">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="text-gray-700 pt-1.5 text-base">
                    {renderRichText(msg.content)}
                  </div>
                </div>
              ) : (
                <div className="flex space-x-3 items-end max-w-[75%]">
                  <div className="bg-primary-600 text-white px-5 py-3 rounded-2xl">
                    {msg.content}
                  </div>
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-semibold">
                    {getUserInitials(user.name)}
                  </div>
                </div>
              )}
            </motion.div>
          ))}

          {isAgentTyping && (
            <motion.div className="flex justify-start">
              <div className="flex space-x-4">
                <div className="w-8 h-8 rounded-full bg-primary-50 flex items-center justify-center text-primary-600">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="flex space-x-1">
                  <span className="typing-dot w-1.5 h-1.5 bg-gray-400 rounded-full"></span>
                  <span className="typing-dot w-1.5 h-1.5 bg-gray-400 rounded-full"></span>
                  <span className="typing-dot w-1.5 h-1.5 bg-gray-400 rounded-full"></span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </main>

      {/* INPUT + SUGGESTIONS */}
      <div className="p-4 bg-gradient-to-t from-white via-white to-transparent">
        <div className="max-w-4xl mx-auto">

          {suggestions.length > 0 && (
            <div className="grid grid-cols-2 gap-2 pb-3">
              {suggestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleQuickQuestion(q)}
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-xs rounded-xl"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSend} className="relative flex items-center">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={t(lang, 'input_placeholder')}
              className="w-full pl-6 pr-14 py-4 rounded-full border"
            />
            <button type="submit" className="absolute right-2 p-2.5 bg-primary-600 text-white rounded-full">
              <Send className="w-5 h-5" />
            </button>
          </form>

          {showCTA && (
            <div className="mt-3 flex justify-center">
              <button
                type="button"
                onClick={() => handleQuickQuestion("Quiero agendar una llamada")}
                className="px-4 py-2 bg-green-600 text-white rounded-full"
              >
                Agendar llamada
              </button>
            </div>
          )}

          <div className="text-center mt-3 text-xs text-gray-400">
            Powered by Block021 AI
          </div>
        </div>
      </div>
    </div>
  );
}