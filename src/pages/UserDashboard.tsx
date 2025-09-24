// src/pages/UserDashboard.tsx

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import CounselorListComponent from './CounselorListComponent';
import ResourcesPage from './ResourcesPage'; // <-- Import the real ResourcesPage

// MUI Imports
import {
  Box, AppBar, Toolbar, Typography, Drawer, List, ListItem, ListItemButton,
  ListItemIcon, ListItemText, Grid, Card, CardContent, CircularProgress, Button
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ChatIcon from '@mui/icons-material/Chat';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import AssessmentIcon from '@mui/icons-material/Assessment';
import LogoutIcon from '@mui/icons-material/Logout';

const drawerWidth = 240;

const DashboardHome: React.FC<{ userData: any }> = ({ userData }) => (
  <>
    <Typography variant="h4" gutterBottom>
      Welcome, {userData?.name || userData?.email}!
    </Typography>
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Self-Condition Report</Typography>
            <Typography variant="body1" color="text.secondary">
              Log your daily mood here to track your progress.
            </Typography>
            <Button variant="contained" sx={{ mt: 2 }}>Log Today's Mood</Button>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  </>
);

const ChatComponent: React.FC = () => <CounselorListComponent />;
const ResourcesComponent: React.FC = () => <ResourcesPage />; // Use the real component
const ReportComponent: React.FC = () => (
    <Card>
      <CardContent>
        <Typography variant="h5">Your Progress</Typography>
        <Typography>Charts and summaries of your mood logs will be displayed here.</Typography>
      </CardContent>
    </Card>
);

const UserDashboard: React.FC = () => {
  const [userData, setUserData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('dashboard');
  const navigate = useNavigate();

  // Simplified useEffect that relies on ProtectedRoute for authentication
  useEffect(() => {
    const fetchUserData = async () => {
        const currentUser = auth.currentUser;
        if(currentUser){
            const docRef = doc(db, "users", currentUser.uid);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
              setUserData(docSnap.data());
            }
        }
        setLoading(false);
    };
    fetchUserData();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard': return userData ? <DashboardHome userData={userData} /> : <CircularProgress />;
      case 'chat': return <ChatComponent />;
      case 'resources': return <ResourcesComponent />;
      case 'report': return <ReportComponent />;
      default: return userData ? <DashboardHome userData={userData} /> : <CircularProgress />;
    }
  };

  const navItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, view: 'dashboard' },
    { text: 'Chat', icon: <ChatIcon />, view: 'chat' },
    { text: 'My Reports', icon: <AssessmentIcon />, view: 'report' },
    { text: 'Resources', icon: <LibraryBooksIcon />, view: 'resources' },
  ];

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><CircularProgress /></Box>;
  }

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>User Dashboard</Typography>
          <Button color="inherit" onClick={handleLogout} startIcon={<LogoutIcon />}>Logout</Button>
        </Toolbar>
      </AppBar>
      <Drawer variant="permanent" sx={{ width: drawerWidth, flexShrink: 0, [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box' } }}>
        <Toolbar />
        <Box sx={{ overflow: 'auto' }}>
          <List>
            {navItems.map((item) => (
              <ListItem key={item.text} disablePadding>
                <ListItemButton selected={activeView === item.view} onClick={() => setActiveView(item.view)}>
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 3, bgcolor: 'grey.100', minHeight: '100vh' }}>
        <Toolbar />
        {renderActiveView()}
      </Box>
    </Box>
  );
};

export default UserDashboard;