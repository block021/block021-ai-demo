import { sendMessage } from './db';

type ConversationState =
  | "initial"
  | "qualifying_project"
  | "qualifying_scope"
  | "closing";

const conversationMemory: Record<
  string,
  {
    state: ConversationState;
    data: {
      projectType?: string;
      scope?: string;
    };
  }
> = {};

// Helper: enviar mensajes progresivos (tipo humano)
const sendProgressiveMessages = async (
  chatId: string,
  messages: string[],
  baseDelay = 800
) => {
  let delay = baseDelay;

  for (const msg of messages) {
    setTimeout(async () => {
      await sendMessage(chatId, "agent", msg, "sent");
    }, delay);

    // Incrementa delay según longitud → más natural
    delay += 1200 + msg.length * 10;
  }
};

export const triggerAgentResponse = async (
  chatId: string,
  userMessage: string,
  userName: string
) => {
  const lowerMsg = userMessage.toLowerCase();

  // Inicializar memoria si no existe
  if (!conversationMemory[chatId]) {
    conversationMemory[chatId] = {
      state: "initial",
      data: {},
    };
  }

  const memory = conversationMemory[chatId];

  switch (memory.state) {
    // =========================
    // 1. INICIO
    // =========================
    case "initial":
      if (lowerMsg.includes("cotiza") || lowerMsg.includes("precio")) {
        memory.state = "qualifying_project";

        sendProgressiveMessages(chatId, [
          `Perfecto ${userName} 🙌`,
          `Te ayudo con la cotización.`,
          `Para empezar, necesito entender algo clave:`,
          `👉 ¿Tu proyecto es una página web, una app o algo diferente?`,
        ]);

      } else if (lowerMsg.includes("servicio") || lowerMsg.includes("hacen")) {
        sendProgressiveMessages(chatId, [
          `En **Block 021** creamos soluciones digitales enfocadas en negocio:`,
          `• **Desarrollo Web & Apps**`,
          `• **Agentes de IA** (como este 🤖)`,
          `• **Diseño UI/UX**`,
          `¿Cuál te interesa explorar?`,
        ]);

      } else if (lowerMsg.includes("problema") || lowerMsg.includes("reporte")) {
        sendProgressiveMessages(chatId, [
          `Entiendo ${userName}, gracias por reportarlo.`,
          `Voy a escalar esto con el equipo de soporte.`,
          `En breve alguien se pondrá en contacto contigo para darle seguimiento.`,
        ]);

      } else {
        sendProgressiveMessages(chatId, [
          `Gracias por escribir, ${userName} 🙌`,
          `Puedo ayudarte a cotizar un proyecto o explicarte cómo funcionan nuestros servicios.`,
          `¿Qué te gustaría hacer?`,
        ]);
      }
      break;

    // =========================
    // 2. TIPO DE PROYECTO
    // =========================
    case "qualifying_project":
      memory.data.projectType = userMessage;
      memory.state = "qualifying_scope";

      sendProgressiveMessages(chatId, [
        `Genial 👌`,
        `Entonces estamos hablando de: *${userMessage}*`,
        `Ahora, para darte algo más preciso:`,
        `👉 ¿Es un proyecto nuevo o ya tienes algo existente que quieras mejorar?`,
        `👉 ¿Tienes contenido listo o habría que desarrollarlo?`,
      ]);

      break;

    // =========================
    // 3. ALCANCE
    // =========================
    case "qualifying_scope":
      memory.data.scope = userMessage;
      memory.state = "closing";

      sendProgressiveMessages(chatId, [
        `Perfecto, ya tengo una idea mucho más clara 🔍`,
        `Con esto podemos armar una propuesta bastante acertada.`,
        `👉 Siguiente paso:`,
        `¿Prefieres que te enviemos una cotización formal o una llamada rápida de 10 min para afinar detalles?`,
      ]);

      break;

    // =========================
    // 4. CIERRE
    // =========================
    case "closing":
      sendProgressiveMessages(chatId, [
        `Excelente ${userName} 🚀`,
        `La llamada suele ser lo más eficiente para darte un rango realista.`,
        `👉 ¿En qué horario te viene bien hoy?`,
      ]);

      break;
  }
};