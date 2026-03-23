import React, { useState, useEffect } from 'react';
import { createChatSession } from '../services/db';
import WelcomeScreen from './WelcomeScreen';
import ChatInterface from './ChatInterface';
import type { Lang } from '../services/i18n';

interface UserData {
  name: string;
  phone: string;
  chatId: string;
}

export default function AgentApp() {
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lang, setLang] = useState<Lang>('es');

  useEffect(() => {
    const savedUser = localStorage.getItem('agentSession');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    const savedLang = localStorage.getItem('agentLang') as Lang;
    if (savedLang) {
      setLang(savedLang);
    }
  }, []);

  const handleLangChange = (newLang: Lang) => {
    setLang(newLang);
    localStorage.setItem('agentLang', newLang);
  };

  const handleStart = async (name: string, phone: string) => {
    setIsLoading(true);
    try {
      const chatId = await createChatSession(name, phone);
      const sessionData = { name, phone, chatId };
      setUser(sessionData);
      localStorage.setItem('agentSession', JSON.stringify(sessionData));
    } catch (error) {
      console.error("Failed to start session:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('agentSession');
    setUser(null);
  };

  if (!user) {
    return <WelcomeScreen onStart={handleStart} isLoading={isLoading} lang={lang} setLang={handleLangChange} />;
  }

  return <ChatInterface user={user} onLogout={handleLogout} lang={lang} />;
}
