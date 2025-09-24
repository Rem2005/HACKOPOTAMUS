// src/pages/CounselorChatList.tsx
import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db, auth, rtdb } from '../firebase'; // 1. Import rtdb
import { ref, onValue } from 'firebase/database'; // 2. Import rtdb functions
import { useNavigate } from 'react-router-dom';
import { List, ListItem, ListItemButton, ListItemText, Typography, CircularProgress, Box, Paper, Badge, styled } from '@mui/material';

// 3. Styled component for the green "online" dot
const StyledBadge = styled(Badge)(({ theme }) => ({
  '& .MuiBadge-badge': {
    backgroundColor: '#44b700',
    color: '#44b700',
    boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
    '&::after': {
      position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
      borderRadius: '50%', animation: 'ripple 1.2s infinite ease-in-out',
      border: '1px solid currentColor', content: '""',
    },
  },
  '@keyframes ripple': {
    '0%': { transform: 'scale(.8)', opacity: 1 },
    '100%': { transform: 'scale(2.4)', opacity: 0 },
  },
}));

const CounselorChatList: React.FC = () => {
  const [chats, setChats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) { setLoading(false); return; }

    const q = query(collection(db, "chats"), where("participants", "array-contains", user.uid));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const chatsList = querySnapshot.docs.map((chatDoc) => {
        const chatData = chatDoc.data();
        const clientUid = chatData.participants.find((p: string) => p !== user.uid);
        if (!clientUid) return null;
        return { 
          id: chatDoc.id, clientId: clientUid,
          clientName: chatData.participantNames?.[clientUid] || 'A User',
          lastMessage: chatData.lastMessage?.text || 'No messages yet',
          unreadCount: chatData.counselorUnreadCount || 0,
          isOnline: false, // Default to offline, will be updated by RTDB
        };
      });
      setChats(chatsList.filter(chat => chat !== null));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  // 4. New useEffect to listen for online status changes
  useEffect(() => {
    const listeners: Function[] = [];
    chats.forEach(chat => {
      const clientStatusRef = ref(rtdb, `/status/${chat.clientId}`);
      const listener = onValue(clientStatusRef, (snapshot) => {
        const isOnline = snapshot.val()?.state === 'online';
        setChats(prevChats =>
          prevChats.map(c =>
            c.id === chat.id ? { ...c, isOnline } : c
          )
        );
      });
      listeners.push(() => clientStatusRef.off('value', listener));
    });
    // Cleanup listeners when component unmounts or chats list changes
    return () => { listeners.forEach(cleanup => cleanup()); };
  }, [chats.map(c => c.id).join(',')]); // Rerun when the list of chat IDs changes

  const handleOpenChat = (chatId: string, clientName: string) => {
    navigate(`/counselor-chat/${chatId}`, { state: { clientName } });
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>My Chats</Typography>
      {chats.length === 0 ? (
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography>You have no active chats yet.</Typography>
          <Typography color="text.secondary">When a user starts a chat with you, it will appear here.</Typography>
        </Paper>
      ) : (
        <List component={Paper}>
          {chats.map((chat) => (
            <ListItem key={chat.id} disablePadding divider secondaryAction={ chat.unreadCount > 0 ? (<Badge badgeContent={chat.unreadCount} color="error" />) : null }>
              <ListItemButton onClick={() => handleOpenChat(chat.id, chat.clientName)}>
                {/* 5. Wrap ListItemText with the StyledBadge for the online indicator */}
                <StyledBadge overlap="circular" anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} variant="dot" invisible={!chat.isOnline}>
                  <ListItemText 
                    primary={`Chat with ${chat.clientName}`}
                    secondary={chat.lastMessage}
                    secondaryTypographyProps={{ 
                      noWrap: true, 
                      style: { 
                        fontWeight: chat.unreadCount > 0 ? 'bold' : 'normal',
                        color: chat.unreadCount > 0 ? 'text.primary' : 'text.secondary'
                      }
                    }}
                  />
                </StyledBadge>
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  );
};

export default CounselorChatList;