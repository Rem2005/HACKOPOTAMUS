// src/pages/CounselorListComponent.tsx

import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs, doc, setDoc, getDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, Typography, Button, Grid, CircularProgress, Box, Avatar, Alert } from '@mui/material';

// Define proper interface for counselor
interface Counselor {
  id: string;
  name: string;
  specialization?: string;
  bio?: string;
  isListed: boolean;
}

const CounselorListComponent: React.FC = () => {
  const [counselors, setCounselors] = useState<Counselor[]>([]);
  const [loading, setLoading] = useState(true);
  const [chatCreationError, setChatCreationError] = useState<string | null>(null);
  const [isCreatingChatId, setIsCreatingChatId] = useState<string | null>(null);
  const navigate = useNavigate();
  const user = auth.currentUser;

  // Utility function to clean undefined values
  const cleanData = (data: any) => {
    const cleaned: any = {};
    for (const [key, value] of Object.entries(data)) {
      cleaned[key] = value === undefined ? null : value;
    }
    return cleaned;
  };

  useEffect(() => {
    const fetchCounselors = async () => {
      try {
        const q = query(collection(db, "counselors"), where("isListed", "==", true));
        const querySnapshot = await getDocs(q);
        const counselorsList: Counselor[] = querySnapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() } as Counselor))
          .filter((counselor: Counselor) => counselor.name && typeof counselor.name === 'string');
        setCounselors(counselorsList);
      } catch (error) {
        console.error("Error fetching counselors:", error);
        setChatCreationError("Could not load counselors. Please check your Firestore rules.");
      } finally {
        setLoading(false);
      }
    };
    fetchCounselors();
  }, []);

  const handleStartChat = async (counselorId: string, counselorName: string) => {
    if (!user) return;
    
    setIsCreatingChatId(counselorId);
    setChatCreationError(null);

    try {
      const userId = user.uid;
      
      const userDocRef = doc(db, 'users', userId);
      const userDocSnap = await getDoc(userDocRef);
      const userName = userDocSnap.exists() ? (userDocSnap.data().name || 'A User') : 'A User';

      const chatId = [userId, counselorId].sort().join('_');
      const chatDocRef = doc(db, 'chats', chatId);

      console.log("Writing to Firestore:", { userId, userName, counselorId, counselorName, chatId });

      const docSnap = await getDoc(chatDocRef);
      if (!docSnap.exists()) {
        await setDoc(chatDocRef, {
          participants: [userId, counselorId],
          participantNames: cleanData({
            [userId]: userName,
            [counselorId]: counselorName || 'Unknown Counselor'
          }),
          createdAt: new Date(),
          status: 'pending',
          lastMessage: null,
        });

        await setDoc(doc(db, 'counselors', counselorId, 'clients', userId), { 
          clientId: userId, 
          startedAt: new Date() 
        });
      }
      
      navigate(`/chat/${chatId}`, { state: { recipientName: counselorName || 'Unknown Counselor' } });
    } catch (err) {
      console.error("ERROR STARTING CHAT:", err);
      setChatCreationError("Failed to start chat. Check console for details.");
    } finally {
      setIsCreatingChatId(null);
    }
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
  }
  
  return (
    <Box>
      <Typography variant="h4" gutterBottom>Find a Counselor</Typography>
      {chatCreationError && <Alert severity="error" sx={{ mb: 2 }}>{chatCreationError}</Alert>}
      <Grid container spacing={3}>
        {counselors.map((counselor) => (
          <Grid item xs={12} sm={6} md={4} key={counselor.id}>
            <Card sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Avatar sx={{ width: 56, height: 56, mb: 2, bgcolor: 'primary.main' }}>{counselor.name.charAt(0)}</Avatar>
                <Typography variant="h6">{counselor.name}</Typography>
                <Typography color="text.secondary" gutterBottom>{counselor.specialization}</Typography>
                <Typography variant="body2">{counselor.bio}</Typography>
              </CardContent>
              <Box sx={{ p: 2, position: 'relative' }}>
                <Button 
                  fullWidth 
                  variant="contained" 
                  disabled={isCreatingChatId === counselor.id} 
                  onClick={() => handleStartChat(counselor.id, counselor.name)}
                >
                  Start Chat
                </Button>
                {isCreatingChatId === counselor.id && (
                  <CircularProgress size={24} sx={{ position: 'absolute', top: '50%', left: '50%', marginTop: '-12px', marginLeft: '-12px' }} />
                )}
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default CounselorListComponent;