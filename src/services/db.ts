import { db } from "../firebase/config";
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, doc, getDoc, updateDoc } from "firebase/firestore";

// Function to start a new chat session
export const createChatSession = async (name: string, phone: string) => {
  const chatRef = await addDoc(collection(db, "chats"), {
    userName: name,
    userPhone: phone,
    createdAt: serverTimestamp(),
    status: "active",
  });
  return chatRef.id;
};

// Function to send a message
export const sendMessage = async (chatId: string, role: "user" | "agent", content: string, status: string = 'sent') => {
  await addDoc(collection(db, `chats/${chatId}/messages`), {
    role,
    content,
    createdAt: serverTimestamp(),
    status
  });
};

type MessageRole = "user" | "agent";

interface ProgressiveMessage {
  content: string;
  delay?: number;
}

// Enviar múltiples mensajes con timing natural
export const sendMessagesProgressively = async (
  chatId: string,
  role: MessageRole,
  messages: ProgressiveMessage[]
) => {
  let accumulatedDelay = 0;

  messages.forEach((msg, index) => {
    const baseDelay =
      msg.delay ??
      800 + msg.content.length * 12 + Math.random() * 400;

    accumulatedDelay += baseDelay;

    setTimeout(async () => {
      await sendMessage(chatId, role, msg.content, "sent");
    }, accumulatedDelay);
  });
};

// Listener for messages
export const listenToMessages = (chatId: string, callback: (msgs: any[]) => void) => {
  const q = query(collection(db, `chats/${chatId}/messages`), orderBy("createdAt", "asc"));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  });
};

// Admin: Listener for all chats
export const listenToAllChats = (callback: (chats: any[]) => void) => {
  const q = query(collection(db, "chats"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  });
};
