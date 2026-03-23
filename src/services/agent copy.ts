import { sendMessage } from './db';

// Simple mocked agent logic
export const triggerAgentResponse = async (chatId: string, userMessage: string, userName: string) => {
  const lowerMsg = userMessage.toLowerCase();

  let responseText = "";

  if (lowerMsg.includes("cotiza") || lowerMsg.includes("precio")) {
    responseText = `¡Claro ${userName}! Para darte una cotización exacta, ¿podrías comentarme más sobre las necesidades de tu proyecto?\n\n• ¿Es un rediseño o un proyecto nuevo?\n• ¿Cuántas secciones estimas necesarias?\n• ¿Tienes el contenido listo?`;
  } else if (lowerMsg.includes("servicio") || lowerMsg.includes("hacen")) {
    responseText = `En **Block 021** (block021.com) nos especializamos en crear experiencias digitales:\n\n1. **Desarrollo Web & Apps**\n2. **Agentes de IA** (como yo 🤖)\n3. **Diseño UI/UX**\n\n¿En cuál de estos servicios estás interesado?`;
  } else if (lowerMsg.includes("reporte") || lowerMsg.includes("problema")) {
    responseText = `Entiendo, ${userName}. He registrado tu solicitud para pasarlo al equipo de soporte. Un representante se pondrá en contacto contigo muy pronto para darle seguimiento a este reporte.`;
  } else {
    responseText = `Gracias por tu mensaje, ${userName}. Nos ayudarías a despejar algunas dudas en 3 minutos. ¿Podemos llamarte en los próximos 10 minutos?`;
  }

  // Simulate thinking delay
  setTimeout(() => {
    // After some typing time, send the actual message
    setTimeout(async () => {
      await sendMessage(chatId, "agent", responseText, "sent");
    }, 2500);
  }, 1000);
};
