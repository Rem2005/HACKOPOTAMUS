// src/pages/HomePage.tsx

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Container, Grid } from '@mui/material';
import { keyframes } from '@emotion/react';
import '@fontsource/playfair-display'; // Import Playfair Display

// --- SUBTLE BACKGROUND ANIMATION ---
const kenBurnsEffect = keyframes`
  0% {
    transform: scale(1) translate(0, 0);
  }
  100% {
    transform: scale(1.1) translate(-2%, 2%);
  }
`;

// --- NEW SUBTLE TEXT ANIMATION ---
const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const HomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        color: 'white',
        textAlign: 'center',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundImage: `url(/bg.png)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          animation: `${kenBurnsEffect} 30s infinite alternate linear`,
          zIndex: -1,
        }
      }}
    >
      <Container maxWidth="md">
        <Typography 
          variant="h1" 
          component="h1" 
          gutterBottom
          sx={{ 
            fontFamily: "'Playfair Display', serif", // Apply Playfair
            fontWeight: 'bold', 
            textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
            animation: `${fadeIn} 1.5s ease-out forwards`,
          }}
        >
          ReMind
        </Typography>
        <Typography 
          variant="h5" 
          component="p" 
          gutterBottom
          sx={{ 
            mb: 4, 
            fontFamily: "'Playfair Display', serif",
            fontWeight: 'bold', // make it bold
            color: 'white',
            textShadow: '0 0 6px rgba(255,255,255,0.6), 0 0 12px rgba(255,255,255,0.4)', // subtle glow
            animation: `${fadeIn} 1.5s ease-out 0.5s forwards`,
            opacity: 0,
          }}
        >
          Strength After The Storm
        </Typography>
        <Grid 
          container 
          spacing={2} 
          justifyContent="center"
          sx={{
            animation: `${fadeIn} 1.5s ease-out 1s forwards`,
            opacity: 0,
          }}
        >
          <Grid item>
            <Button
              variant="contained"
              color="primary"
              size="large"
              onClick={() => navigate('/login')}
              sx={{ boxShadow: 3 }}
            >
              Login
            </Button>
          </Grid>
          <Grid item>
            <Button
              variant="outlined"
              color="inherit"
              size="large"
              onClick={() => navigate('/signup')}
              sx={{ borderColor: 'white', color: 'white', boxShadow: 3 }}
            >
              Sign Up
            </Button>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default HomePage;