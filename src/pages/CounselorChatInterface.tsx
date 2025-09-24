// src/pages/CounselorChatInterface.tsx
import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, doc, updateDoc, increment } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Box, TextField, Button, Paper, Typography, AppBar, Toolbar, CircularProgress } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import VideoCallIcon from '@mui/icons-material/VideoCall';
import AgoraRTC from 'agora-rtc-sdk-ng';
import axios from 'axios';

interface Message {
  id: string;
  text: string;
  senderId: string;
  timestamp: any;
}

const CallComponent: React.FC<{ chatId: string; userId: string }> = ({ chatId, userId }) => {
  const [inCall, setInCall] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [remoteUsers, setRemoteUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const clientRef = useRef(AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' }));
  const localVideoTrackRef = useRef<any>(null);
  const localAudioTrackRef = useRef<any>(null);

  useEffect(() => {
    const fetchToken = async () => {
      try {
        const response = await axios.get('http://localhost:3001/api/token', {
          params: { channelName: chatId, uid: userId || 0 },
        });
        setToken(response.data.token);
        setTokenError(null);
      } catch (error) {
        console.error('Failed to fetch token:', error);
        setTokenError('Could not connect to call server. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    if (chatId && userId) fetchToken();
    else {
      setTokenError('Invalid chat or user ID.');
      setLoading(false);
    }
  }, [chatId, userId]);

  useEffect(() => {
    const client = clientRef.current;
    
    // Store function references for proper cleanup
    const handleUserPublished = async (user: any, mediaType: string) => {
      await client.subscribe(user, mediaType);
      if (mediaType === 'video') {
        setRemoteUsers((prev) => [...prev.filter((u) => u.uid !== user.uid), user]);
      }
    };

    const handleUserUnpublished = (user: any) => {
      setRemoteUsers((prev) => prev.filter((u) => u.uid !== user.uid));
    };

    client.on('user-published', handleUserPublished);
    client.on('user-unpublished', handleUserUnpublished);
    
    return () => {
      // Properly remove listeners with function references
      client.off('user-published', handleUserPublished);
      client.off('user-unpublished', handleUserUnpublished);
    };
  }, []);

  const joinChannel = async () => {
    if (!token || !chatId) return;
    try {
      const client = clientRef.current;
      await client.join(
        '01702b01bf2d45ab98aa5cd85573e444', // Your App ID
        chatId,
        token,
        userId || null
      );
      localAudioTrackRef.current = await AgoraRTC.createMicrophoneAudioTrack();
      localVideoTrackRef.current = await AgoraRTC.createCameraVideoTrack();
      await client.publish([localAudioTrackRef.current, localVideoTrackRef.current]);
      setInCall(true);
    } catch (error) {
      console.error('Failed to join call:', error);
      setTokenError('Failed to start call. Please try again.');
    }
  };

  const leaveChannel = async () => {
    if (localAudioTrackRef.current) localAudioTrackRef.current.close();
    if (localVideoTrackRef.current) localVideoTrackRef.current.close();
    await clientRef.current.leave();
    setInCall(false);
    setRemoteUsers([]);
  };

  if (loading) return <CircularProgress />;
  if (tokenError) return <Typography color="error">{tokenError}</Typography>;

  return (
    <Box sx={{ mt: 2 }}>
      {inCall ? (
        <Box>
          <Typography variant="body2">Video Call in Progress</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            {localVideoTrackRef.current && (
              <video
                ref={(node) => {
                  if (node && localVideoTrackRef.current) localVideoTrackRef.current.play(node);
                }}
                autoPlay
                playsInline
                style={{ width: '100%', maxWidth: '300px', borderRadius: '8px' }}
              />
            )}
            {remoteUsers.map((user) => (
              user.videoTrack && (
                <video
                  key={user.uid}
                  ref={(node) => {
                    if (node && user.videoTrack) user.videoTrack.play(node);
                  }}
                  autoPlay
                  playsInline
                  style={{ width: '100%', maxWidth: '300px', borderRadius: '8px' }}
                />
              )
            ))}
          </Box>
          <Button variant="outlined" color="error" onClick={leaveChannel} sx={{ mt: 1 }}>
            End Call
          </Button>
        </Box>
      ) : (
        <Button
          variant="contained"
          startIcon={<VideoCallIcon />}
          onClick={joinChannel}
          disabled={!token}
        >
          Start Video Call
        </Button>
      )}
    </Box>
  );
};

const CounselorChatInterface: React.FC = () => {
  const { chatId } = useParams<{ chatId: string }>();
  const [clientName, setClientName] = useState('Client');
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const user = auth.currentUser;
  const messagesEndRef = useRef<null | HTMLDivElement>(null);

  if (!user || !chatId) {
    return (
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Typography variant="h6">Please log in and select a valid chat to continue.</Typography>
      </Box>
    );
  }

  useEffect(() => {
    const chatDocRef = doc(db, 'chats', chatId);
    const chatUnsubscribe = onSnapshot(chatDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const clientUid = data.participants.find((p: string) => p !== user.uid);
        if (clientUid && data.participantNames) {
          setClientName(data.participantNames[clientUid] || 'Client');
        }
      }
    });

    updateDoc(chatDocRef, {
      status: 'active',
      counselorUnreadCount: 0,
    }).catch((error) => console.error('Error updating chat status:', error));

    const messagesCol = collection(db, 'chats', chatId, 'messages');
    const q = query(messagesCol, orderBy('timestamp'));
    const messagesUnsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Message)));
    });

    return () => {
      chatUnsubscribe();
      messagesUnsubscribe();
    };
  }, [chatId, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '') return;

    try {
      await addDoc(collection(db, 'chats', chatId, 'messages'), {
        text: newMessage,
        senderId: user.uid,
        timestamp: serverTimestamp(),
      });

      const chatDocRef = doc(db, 'chats', chatId);
      await updateDoc(chatDocRef, {
        lastMessage: { text: newMessage, timestamp: serverTimestamp() },
        userUnreadCount: increment(1),
      });

      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6">Chat with {clientName}</Typography>
        </Toolbar>
      </AppBar>
      <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2, display: 'flex', flexDirection: 'column' }}>
        {messages.map((msg) => (
          <Paper
            key={msg.id}
            sx={{
              p: 1.5,
              mb: 1,
              maxWidth: '70%',
              wordBreak: 'break-word',
              alignSelf: msg.senderId === user.uid ? 'flex-end' : 'flex-start',
              bgcolor: msg.senderId === user.uid ? 'primary.main' : 'grey.300',
              color: msg.senderId === user.uid ? 'primary.contrastText' : 'inherit',
              ml: msg.senderId === user.uid ? 'auto' : 0,
              mr: msg.senderId !== user.uid ? 'auto' : 0,
            }}
          >
            {msg.text}
          </Paper>
        ))}
        <div ref={messagesEndRef} />
      </Box>
      <Box sx={{ p: 2, bgcolor: 'background.paper' }}>
        <CallComponent chatId={chatId} userId={user.uid} />
        <Box component="form" onSubmit={handleSendMessage} sx={{ mt: 2 }}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            slotProps={{
              input: {
                endAdornment: (
                  <Button type="submit" variant="contained" endIcon={<SendIcon />}>
                    Send
                  </Button>
                ),
              },
            }}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default CounselorChatInterface;