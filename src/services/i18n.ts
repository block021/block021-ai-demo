export const translations = {
  es: {
    welcome_title: "¡Hola! Soy tu Asistente IA",
    welcome_subtitle: "Por favor, compártenos tu nombre y teléfono para comenzar y ofrecerte la mejor atención.",
    name_label: "Nombre",
    name_placeholder: "Ej. Juan Pérez",
    phone_label: "Teléfono",
    phone_placeholder: "Ej. 55 1234 5678",
    start_btn: "Comenzar",
    connecting_btn: "Conectando...",
    agent_name: "Asistente IA",
    online: "En línea",
    input_placeholder: "Escribe un mensaje...",
  },
  en: {
    welcome_title: "Hello! I'm your AI Assistant",
    welcome_subtitle: "Please share your name and phone number to start and get the best service.",
    name_label: "Name",
    name_placeholder: "E.g. John Doe",
    phone_label: "Phone",
    phone_placeholder: "E.g. +1 234 567 890",
    start_btn: "Start",
    connecting_btn: "Connecting...",
    agent_name: "AI Assistant",
    online: "Online",
    input_placeholder: "Type a message...",
  }
};

export type Lang = 'es' | 'en';

export const t = (lang: Lang, key: keyof typeof translations['es']) => {
  return translations[lang][key] || translations['es'][key];
};
