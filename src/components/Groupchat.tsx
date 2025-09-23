// src/components/Chat.tsx

import React, { useState, useRef, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, orderBy } from 'firebase/firestore';
import { auth, db, sendMessage } from '../firebase';

// Assume chatId is passed as a prop, e.g., from a user list
const Chat = ({ chatId }) => {
  const [user] = useAuthState(auth);
  const [input, setInput] = useState('');
  const bottomOfChat = useRef<null | HTMLDivElement>(null);

  // Create a query to get messages from the correct chat, ordered by time
  const messagesRef = collection(db, 'groups', groupId, 'messages');
  const q = query(messagesRef, orderBy('createdAt', 'asc'));

  // Use the hook to listen to real-time updates
  const [messagesSnapshot] = useCollection(q);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() === '' || !user) return;

    const messageData = {
      text: input,
      uid: user.uid,
      displayName: user.displayName || user.email, // Use displayName or email
    };

    await sendMessage(chatId, messageData);
    setInput(''); // Clear the input field
  };
  
  // Auto-scroll to the bottom when new messages arrive
  useEffect(() => {
    bottomOfChat.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messagesSnapshot]);

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]"> {/* Full height minus navbar */}
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messagesSnapshot?.docs.map((doc) => {
          const message = doc.data();
          const isSender = message.uid === user?.uid;
          return (
            <div
              key={doc.id}
              className={`flex ${isSender ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg shadow ${
                  isSender
                    ? 'bg-indigo-500 text-white'
                    : 'bg-white text-gray-800'
                }`}
              >
                {!isSender && (
                    <p className="text-xs text-gray-500 font-bold">{message.displayName}</p>
                )}
                <p>{message.text}</p>
              </div>
            </div>
          );
        })}
        {/* Dummy div to scroll to */}
        <div ref={bottomOfChat}></div>
      </div>

      {/* Message Input Form */}
      <div className="p-4 bg-white border-t">
        <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            className="px-6 py-2 text-white bg-indigo-600 rounded-full hover:bg-indigo-700 focus:outline-none"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
};

export default Chat;
