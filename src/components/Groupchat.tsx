// src/components/GroupChat.tsx

import React, { useState, useEffect, useRef } from 'react';
import {
  collection,
  query,
  onSnapshot,
  orderBy,
  addDoc,
  serverTimestamp,
  doc,
  getDoc
} from 'firebase/firestore';
import { db, auth } from '../firebase';

interface Message {
  id: string;
  text: string;
  senderId: string;
  authorName: string;
  timestamp: any;
}

interface GroupChatProps {
  groupId: string;
}

const GroupChat: React.FC<GroupChatProps> = ({ groupId }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [userDisplayName, setUserDisplayName] = useState('Anonymous');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentUser = auth.currentUser;

  // Fetch the current user's display name
  useEffect(() => {
    if (!currentUser) return;

    const fetchUserName = async () => {
      const userRef = doc(db, 'users', currentUser.uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        const userData = userSnap.data();
        if (userData?.email) {
          setUserDisplayName(userData.email.split('@')[0]);
        }
      }
    };
    fetchUserName();
  }, [currentUser]);

  // Real-time listener for messages in the specific group
  useEffect(() => {
    if (!groupId) return;

    const messagesRef = collection(db, 'chats', groupId, 'messages');
    const q = query(messagesRef, orderBy('timestamp'));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const msgs: Message[] = [];
      querySnapshot.forEach((doc) => {
        msgs.push({
          id: doc.id,
          ...doc.data(),
        } as Message);
      });
      setMessages(msgs);
    });

    return () => unsubscribe(); // Cleanup the listener
  }, [groupId]);

  // Auto-scroll to the bottom of the chat
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !currentUser || !groupId) return;

    const messagesRef = collection(db, 'chats', groupId, 'messages');
    await addDoc(messagesRef, {
      text: newMessage,
      senderId: currentUser.uid,
      authorName: userDisplayName,
      timestamp: serverTimestamp(),
    });

    setNewMessage('');
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-md">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.senderId === currentUser?.uid ? 'items-end' : 'items-start'}`}
          >
            <span className="text-xs text-gray-500 mb-1">
              {msg.senderId === currentUser?.uid ? 'You' : msg.authorName}
            </span>
            <div
              className={`p-3 rounded-lg max-w-xs ${msg.senderId === currentUser?.uid ? 'bg-indigo-500 text-white' : 'bg-gray-200 text-gray-800'}`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
        <div className="flex items-center">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            className="ml-4 px-6 py-3 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
};

export default GroupChat;