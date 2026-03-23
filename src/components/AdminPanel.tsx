import React, { useState, useEffect, useRef } from 'react';
import { listenToAllChats, listenToMessages } from '../services/db';
import { Users, MessagesSquare, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function AdminPanel() {
  const [chats, setChats] = useState<any[]>([]);
  const [selectedChat, setSelectedChat] = useState<any | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = listenToAllChats((chatsData) => {
      setChats(chatsData);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (selectedChat) {
      const unsubscribe = listenToMessages(selectedChat.id, (msgs) => {
        setMessages(msgs);
      });
      return () => unsubscribe();
    }
  }, [selectedChat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '';
    return format(timestamp.toDate(), "dd MMM yyyy, HH:mm", { locale: es });
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      
      {/* Sidebar with Chat List */}
      <aside className="w-1/3 bg-white border-r border-gray-100 flex flex-col h-full">
        <div className="p-6 border-b border-gray-100">
          <h1 className="text-xl font-bold text-gray-900 flex items-center">
            <Users className="w-5 h-5 mr-2 text-primary-600" />
            Solicitudes Clientes
          </h1>
          <p className="text-sm text-gray-500 mt-1">Panel de control del Agente IA</p>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {chats.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-sm">
              No hay chats registrados aún.
            </div>
          ) : (
            <ul className="divide-y divide-gray-50">
              {chats.map(chat => (
                <li key={chat.id}>
                  <button 
                    onClick={() => setSelectedChat(chat)}
                    className={`w-full text-left p-4 hover:bg-gray-50 transition-colors flex items-center justify-between ${selectedChat?.id === chat.id ? 'bg-primary-50/50' : ''}`}
                  >
                    <div>
                      <h3 className="font-semibold text-gray-900">{chat.userName}</h3>
                      <p className="text-sm text-gray-500">{chat.userPhone}</p>
                      <p className="text-xs text-gray-400 mt-1">{formatDate(chat.createdAt)}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      {/* Main Chat View */}
      <main className="flex-1 flex flex-col h-full bg-white relative">
        {selectedChat ? (
          <>
            <header className="px-8 py-6 border-b border-gray-100 bg-white sticky top-0 z-10">
              <h2 className="text-xl font-semibold text-gray-900">{selectedChat.userName}</h2>
              <p className="text-sm text-gray-500">{selectedChat.userPhone}</p>
            </header>
            
            <div className="flex-1 overflow-y-auto p-8 space-y-6">
              {messages.length === 0 ? (
                <p className="text-center text-gray-400 mt-10">Este chat no tiene mensajes aún.</p>
              ) : (
                messages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`px-5 py-3 rounded-2xl max-w-[70%] ${msg.role === 'user' ? 'bg-gray-100 text-gray-800 rounded-tr-sm' : 'bg-primary-50 text-primary-900 rounded-tl-sm'}`}>
                      <p className="text-sm font-medium mb-1 opacity-50">{msg.role === 'user' ? 'Cliente' : 'Agente IA'}</p>
                      <div className="whitespace-pre-wrap">{msg.content.replace(/\*\*/g, '')}</div>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>
            
            <div className="p-6 bg-gray-50 border-t border-gray-100 mt-auto text-center text-sm text-gray-500">
              Vista de Sólo Lectura - Modo Administrador
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
            <MessagesSquare className="w-16 h-16 mb-4 opacity-50" />
            <p>Selecciona un chat para ver la conversación</p>
          </div>
        )}
      </main>
      
    </div>
  );
}
