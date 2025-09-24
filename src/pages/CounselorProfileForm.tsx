// src/pages/CounselorProfileForm.tsx

import React, { useState } from 'react';
import { doc, setDoc, getDoc } from 'firebase/firestore'; // <-- Import getDoc
import { db, auth } from '../firebase';
import { Box, Button, TextField, Typography, Container, CircularProgress, Card, CardContent } from '@mui/material';

interface CounselorProfileFormProps {
  onProfileComplete: () => void;
}

const CounselorProfileForm: React.FC<CounselorProfileFormProps> = ({ onProfileComplete }) => {
  const [specialization, setSpecialization] = useState('');
  const [bio, setBio] = useState('');
  const [loading, setLoading] = useState(false);
  const user = auth.currentUser;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    try {
      // --- Start of Fix ---
      // 1. Fetch the user's document from the 'users' collection to get their name
      const userDocRef = doc(db, 'users', user.uid);
      const userDocSnap = await getDoc(userDocRef);
      const userName = userDocSnap.exists() ? userDocSnap.data().name : user.email; // Use name if it exists
      // --- End of Fix ---

      // 2. Create the profile in 'counselors' using the fetched name
      await setDoc(doc(db, 'counselors', user.uid), {
        name: userName, // <-- Use the correct name here
        email: user.email,
        specialization: specialization,
        bio: bio,
        isListed: true,
        createdAt: new Date(),
      });
      onProfileComplete();
    } catch (error) {
      console.error("Error creating profile:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 8, textAlign: 'center' }}>
        <Card>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h4" gutterBottom>Complete Your Profile</Typography>
            <Typography color="text.secondary" sx={{ mb: 4 }}>
              Fill out your details to get listed and start connecting with users.
            </Typography>
            <Box component="form" onSubmit={handleSubmit}>
              <TextField
                label="Your Specialization (e.g., Anxiety, Family Therapy)"
                variant="outlined"
                fullWidth
                required
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                sx={{ mb: 2 }}
              />
              <TextField
                label="Short Bio"
                variant="outlined"
                fullWidth
                required
                multiline
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                sx={{ mb: 3 }}
              />
              <Button type="submit" variant="contained" size="large" disabled={loading}>
                {loading ? <CircularProgress size={24} /> : 'Get Listed and Go to Dashboard'}
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};

export default CounselorProfileForm;