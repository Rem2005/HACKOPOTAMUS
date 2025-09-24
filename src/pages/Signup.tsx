// src/pages/Signup.tsx

import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import {
  Container, Box, Avatar, Typography, TextField, Button,
  CircularProgress, Alert, Grid, Link, FormControl, FormLabel,
  RadioGroup, FormControlLabel, Radio
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';

const Signup: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    if (password.length < 6) { setError("Password must be at least 6 characters long."); setLoading(false); return; }
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      await setDoc(doc(db, "users", user.uid), { name: name, email: user.email, role: role, createdAt: new Date() });
      if (role === 'user') navigate('/user-dashboard');
      else navigate('/counselor-dashboard');
    } catch (err: any) {
      if (err.code === 'auth/email-already-in-use') { setError('This email address is already in use.'); } 
      else { setError('An unexpected error occurred.'); }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        // --- THIS IS THE UPDATE ---
        backgroundImage: `url(/bgblur.png)`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <Container component="main" maxWidth="xs" sx={{ p: 0 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 3, backgroundColor: 'white', borderRadius: 2, boxShadow: 3 }}>
          <Avatar sx={{ m: 1, bgcolor: 'secondary.main' }}><LockOutlinedIcon /></Avatar>
          <Typography component="h1" variant="h5">Sign up</Typography>
          <Box component="form" onSubmit={handleSignup} noValidate sx={{ mt: 1 }}>
            {error && <Alert severity="error" sx={{ width: '100%', mt: 2, mb: 1 }}>{error}</Alert>}
            <TextField margin="normal" required fullWidth id="name" label="Full Name" name="name" autoComplete="name" autoFocus value={name} onChange={(e) => setName(e.target.value)} disabled={loading} />
            <TextField margin="normal" required fullWidth id="email" label="Email Address" name="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading} />
            <TextField margin="normal" required fullWidth name="password" label="Password" type="password" id="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={loading} />
            <FormControl component="fieldset" margin="normal" required>
              <FormLabel component="legend">I am a...</FormLabel>
              <RadioGroup row aria-label="role" name="role" value={role} onChange={(e) => setRole(e.target.value)}>
                <FormControlLabel value="user" control={<Radio />} label="User" disabled={loading} />
                <FormControlLabel value="counselor" control={<Radio />} label="Counselor" disabled={loading} />
              </RadioGroup>
            </FormControl>
            <Box sx={{ position: 'relative', mt: 3, mb: 2 }}>
              <Button type="submit" fullWidth variant="contained" disabled={loading}>Sign Up</Button>
              {loading && <CircularProgress size={24} sx={{ position: 'absolute', top: '50%', left: '50%', marginTop: '-12px', marginLeft: '-12px' }} />}
            </Box>
            <Grid container justifyContent="flex-end">
              <Grid item><Link component={RouterLink} to="/login" variant="body2">{"Already have an account? Sign in"}</Link></Grid>
            </Grid>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Signup;