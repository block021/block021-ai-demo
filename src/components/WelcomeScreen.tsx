import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Globe } from 'lucide-react';
import { t } from '../services/i18n';
import type { Lang } from '../services/i18n';

interface WelcomeScreenProps {
  onStart: (name: string, phone: string) => void;
  isLoading: boolean;
  lang: Lang;
  setLang: (lang: Lang) => void;
}

export default function WelcomeScreen({ onStart, isLoading, lang, setLang }: WelcomeScreenProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && phone.trim()) {
      onStart(name.trim(), phone.trim());
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 bg-gradient-to-b from-primary-50 to-white relative">
      <div className="absolute top-6 right-6 flex items-center bg-white rounded-full p-1 border border-gray-100 shadow-sm">
        <button 
          onClick={() => setLang('es')}
          className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors ${lang === 'es' ? 'bg-primary-100 text-primary-700' : 'text-gray-500 hover:text-gray-900'}`}
        >
          ES
        </button>
        <button 
          onClick={() => setLang('en')}
          className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors ${lang === 'en' ? 'bg-primary-100 text-primary-700' : 'text-gray-500 hover:text-gray-900'}`}
        >
          EN
        </button>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-white rounded-3xl p-8 shadow-sm border border-gray-100"
      >
        <div className="flex items-center justify-center w-12 h-12 bg-primary-100 text-primary-600 rounded-full mb-6">
          <Sparkles className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">{t(lang, 'welcome_title')}</h1>
        <p className="text-gray-500 mb-8">{t(lang, 'welcome_subtitle')}</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">{t(lang, 'name_label')}</label>
            <input 
              type="text" 
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors"
              placeholder={t(lang, 'name_placeholder')}
            />
          </div>
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">{t(lang, 'phone_label')}</label>
            <input 
              type="tel" 
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors"
              placeholder={t(lang, 'phone_placeholder')}
            />
          </div>
          
          <button 
            type="submit" 
            disabled={isLoading || !name.trim() || !phone.trim()}
            className="w-full mt-6 bg-gray-900 hover:bg-gray-800 text-white font-medium py-3 px-4 rounded-xl flex items-center justify-center transition-colors disabled:opacity-70"
          >
            {isLoading ? t(lang, 'connecting_btn') : t(lang, 'start_btn')}
            {!isLoading && <ArrowRight className="w-4 h-4 ml-2" />}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
