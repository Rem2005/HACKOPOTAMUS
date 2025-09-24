// src/pages/CounsellorDashboard.tsx

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { doc, getDoc, collection, onSnapshot, query, where, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import CounselorProfileForm from './CounselorProfileForm';
import CounselorChatList from './CounselorChatList';

// MUI Imports and other constants...
import { Box, AppBar, Toolbar, Typography, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Grid, Card, CardContent, CircularProgress, Button, Badge } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ChatIcon from '@mui/icons-material/Chat';
import PeopleIcon from '@mui/icons-material/People';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';
import MarkChatReadIcon from '@mui/icons-material/MarkChatRead';

const drawerWidth = 240;

const CounselorChatView = () => <CounselorChatList />;

const DashboardHome: React.FC<{ counselorData: any; clientCount: number; pendingChats: any[] }> = ({ counselorData, clientCount, pendingChats }) => {
  const navigate = useNavigate();
  const handleOpenChat = async (chatId: string, clientName: string) => {
    const chatDocRef = doc(db, 'chats', chatId);
    await updateDoc(chatDocRef, { status: 'active' });
    navigate(`/counselor-chat/${chatId}`, { state: { clientName } });
  };
  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}><Card sx={{ height: '100%' }}><CardContent><PeopleIcon color="primary" sx={{ fontSize: 40, mb: 1 }} /><Typography variant="h5">{clientCount}</Typography><Typography color="text.secondary">Active Clients</Typography></CardContent></Card></Grid>
      <Grid item xs={12} md={6}><Card sx={{ height: '100%' }}><CardContent><AccountCircleIcon color="primary" sx={{ fontSize: 40, mb: 1 }} /><Typography variant="h5">{counselorData?.name}</Typography><Typography color="text.secondary">{counselorData?.specialization}</Typography></CardContent></Card></Grid>
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Pending Chat Requests</Typography>
            {pendingChats.length === 0 ? (
              <Typography color="text.secondary">No new requests at the moment.</Typography>
            ) : (
              <List>
                {pendingChats.map((chat) => (
                  <ListItem key={chat.id} disablePadding divider>
                    <ListItemButton onClick={() => handleOpenChat(chat.id, chat.clientName)}>
                      <ListItemIcon><Badge badgeContent={chat.unreadCount > 0 ? chat.unreadCount : null} color="error"><MarkChatReadIcon /></Badge></ListItemIcon>
                      <ListItemText primary={`New request from ${chat.clientName}`} secondary={chat.lastMessage ? `"${chat.lastMessage.text}"` : "Click to respond"} />
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

const CounselorDashboard: React.FC = () => {
  const [counselorData, setCounselorData] = React.useState<any | null>(null);
  const [isListed, setIsListed] = React.useState(false);
  const [clientCount, setClientCount] = React.useState(0);
  const [pendingChats, setPendingChats] = React.useState<any[]>([]);
  const [totalUnread, setTotalUnread] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [activeView, setActiveView] = React.useState('dashboard');
  const navigate = useNavigate();

  React.useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    let profileUnsubscribe: Function | null = null;
    let chatsUnsubscribe: Function | null = null;
    let clientsUnsubscribe: Function | null = null;

    const fetchData = () => {
      const counselorDocRef = doc(db, 'counselors', currentUser.uid);
      profileUnsubscribe = onSnapshot(counselorDocRef, (docSnap) => {
        if (docSnap.exists() && docSnap.data().isListed) {
          setCounselorData(docSnap.data());
          setIsListed(true);

          const chatsQuery = query(collection(db, 'chats'), where('participants', 'array-contains', currentUser.uid));
          chatsUnsubscribe = onSnapshot(chatsQuery, (snapshot) => {
            const allChats = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
            const pending = allChats.filter(chat => chat.status === 'pending').map(chat => {
                const clientUid = chat.participants.find((p: string) => p !== currentUser.uid);
                return { id: chat.id, clientName: chat.participantNames?.[clientUid] || 'A User', unreadCount: chat.counselorUnreadCount || 0, lastMessage: chat.lastMessage };
            });
            const unreadCount = allChats.reduce((acc, chat) => acc + (chat.counselorUnreadCount || 0), 0);
            setPendingChats(pending);
            setTotalUnread(unreadCount);
          });

          const clientsQuery = collection(db, 'counselors', currentUser.uid, 'clients');
          clientsUnsubscribe = onSnapshot(clientsQuery, (snapshot) => { setClientCount(snapshot.size); });

        } else {
          setIsListed(false);
        }
        setLoading(false);
      });
    };

    fetchData();

    return () => {
      if (profileUnsubscribe) profileUnsubscribe();
      if (chatsUnsubscribe) chatsUnsubscribe();
      if (clientsUnsubscribe) clientsUnsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  // --- THIS IS THE FIX ---
  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        // Only render DashboardHome if the data is ready.
        // Otherwise, show a loader to prevent a crash.
        if (!counselorData) {
            return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
        }
        return <DashboardHome counselorData={counselorData} clientCount={clientCount} pendingChats={pendingChats} />;
      
      case 'chats':
        return <CounselorChatView />;
      
      default:
        // Fallback to a loader just in case
        return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
    }
  };

  const navItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, view: 'dashboard' },
    { text: 'Chats', icon: <Badge badgeContent={totalUnread} color="error"><ChatIcon /></Badge>, view: 'chats' },
  ];

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><CircularProgress /></Box>;
  }

  if (!isListed) {
    return <CounselorProfileForm onProfileComplete={() => window.location.reload()} />;
  }

  return (
    <Box sx={{ display: 'flex' }}>
        <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}><Toolbar><Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>Counselor Dashboard</Typography><Button color="inherit" onClick={handleLogout} startIcon={<LogoutIcon />}>Logout</Button></Toolbar></AppBar>
        <Drawer variant="permanent" sx={{ width: drawerWidth, flexShrink: 0, [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box' } }}><Toolbar /><Box sx={{ overflow: 'auto' }}><List>{navItems.map((item) => (<ListItem key={item.text} disablePadding><ListItemButton selected={activeView === item.view} onClick={() => setActiveView(item.view)}><ListItemIcon>{item.icon}</ListItemIcon><ListItemText primary={item.text} /></ListItemButton></ListItem>))}</List></Box></Drawer>
        <Box component="main" sx={{ flexGrow: 1, p: 3, bgcolor: 'grey.100', minHeight: '100vh' }}>
            <Toolbar />
            {renderActiveView()}
        </Box>
    </Box>
  );
};

export default CounselorDashboard;