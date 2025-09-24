// src/pages/ResourcesPage.tsx

import React from 'react';
import { Box, Typography, List, ListItem, ListItemText, Link, Paper } from '@mui/material';

const ResourcesPage: React.FC = () => {
  // --- UPDATED SELF-HELP PDF LINKS FOR POST-DISASTER TRAUMA RECOVERY ---
  const books = [
    {
      title: 'Coping With Trauma Post-Disaster',
      url: 'https://files.hudexchange.info/resources/documents/OHC-DR-Toolkit-Coping-with-Trauma-Post-Disaster.pdf',
    },
    {
      title: 'Taking Care of Your Emotional Health after a Disaster',
      url: 'https://www.redcross.org/content/dam/redcross/atg/PDF_s/Preparedness___Disaster_Recovery/General_Preparedness___Recovery/Emotional/Recovering_Emotionally_-_Large_Print.pdf',
    },
    {
      title: 'Recovering from Disaster (FEMA Guide)',
      url: 'https://www.fema.gov/pdf/areyouready/recovering_from_disaster.pdf',
    },
    {
      title: 'PTSD and CPTSD Self-Help Guide',
      url: 'https://www.livewellsouthwest.co.uk/wp-content/uploads/2021/08/moodjuice-PTSD-Booklet.pdf',
    },
  ];

  const videos = [
    {
      title: 'Mental Health Awareness',
      url: 'https://www.youtube.com/watch?v=wqC1ow0GhZ0&t=1s',
    },
    {
      title: 'Videos on Mental Health After Natural Disasters',
      url: 'https://www.youtube.com/watch?v=a4uoGr1P_hQ',
    },
    {
      title: 'Mental Health Education Video',
      url: 'https://www.youtube.com/watch?v=K-LMPSI6HXE',
    },
  ];

  const blogposts = [
    {
      title: 'How to mentally and emotionally recover after a natural disaster',
      url: 'https://www.redcross.org/get-help/disaster-relief-and-recovery-services/recovering-emotionally.html',
    },
    {
      title: 'Mental Health Effects of Natural Disasters',
      url: 'https://www.nimh.nih.gov/health/topics/coping-with-traumatic-events',
    },
    {
      title: 'Recovering from disasters',
      url: 'https://www.apa.org/topics/disasters-trauma/recovering',
    },
    {
      title: 'Protecting Your (and Your Kids’) Mental Health After a Natural Disaster',
      url: 'https://www.unicef.org/parenting/mental-health/supporting-your-childs-mental-health-after-disaster',
    },
  ];

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', p: 3, mt: 2 }}>
      <Typography variant="h4" component="h1" gutterBottom align="center">
        Mental Health Resources
      </Typography>

      <Paper elevation={3} sx={{ my: 3, p: 2 }}>
        <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
          Books & Guides 📚
        </Typography>
        <List disablePadding>
          {books.map((item, index) => (
            <ListItem key={index} divider={index < books.length - 1}>
              <Link href={item.url} target="_blank" rel="noopener" sx={{ width: '100%', textDecoration: 'none', color: 'inherit' }}>
                <ListItemText primary={item.title} />
              </Link>
            </ListItem>
          ))}
        </List>
      </Paper>

      <Paper elevation={3} sx={{ my: 3, p: 2 }}>
        <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
          Videos 🎬
        </Typography>
        <List disablePadding>
          {videos.map((item, index) => (
            <ListItem key={index} divider={index < videos.length - 1}>
              <Link href={item.url} target="_blank" rel="noopener" sx={{ width: '100%', textDecoration: 'none', color: 'inherit' }}>
                <ListItemText primary={item.title} />
              </Link>
            </ListItem>
          ))}
        </List>
      </Paper>

      <Paper elevation={3} sx={{ my: 3, p: 2 }}>
        <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
          Blog Posts & Articles 📝
        </Typography>
        <List disablePadding>
          {blogposts.map((item, index) => (
            <ListItem key={index} divider={index < blogposts.length - 1}>
              <Link href={item.url} target="_blank" rel="noopener" sx={{ width: '100%', textDecoration: 'none', color: 'inherit' }}>
                <ListItemText primary={item.title} />
              </Link>
            </ListItem>
          ))}
        </List>
      </Paper>
    </Box>
  );
};

export default ResourcesPage;