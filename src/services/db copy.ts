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
