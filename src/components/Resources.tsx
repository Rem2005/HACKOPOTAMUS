// src/pages/ResourcesPage.tsx

import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { useTranslation } from 'react-i18next';

// MUI Imports
import { 
    Box, 
    Typography, 
    Grid, 
    Card, 
    CardContent, 
    CardActions, 
    Button, 
    CircularProgress, 
    Link 
} from '@mui/material';
import ArticleIcon from '@mui/icons-material/Article';

interface Resource {
  id: string;
  title: string;
  description: string;
  link?: string;
}

const ResourcesPage: React.FC = () => {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();

  useEffect(() => {
    const fetchResources = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "resources"));
        const data: Resource[] = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<Resource, 'id'>),
        }));
        setResources(data);
      } catch (err) {
        console.error("Error fetching resources:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchResources();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mt: 4, flexDirection: 'column' }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>{t('resources_loading')}</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom align="center">
        {t('resources_title')}
      </Typography>
      
      {resources.length === 0 ? (
        <Typography align="center" color="text.secondary">
            {t('resources_none_available')}
        </Typography>
      ) : (
        <Grid container spacing={3} sx={{ mt: 2 }}>
          {resources.map((res) => (
            <Grid item xs={12} sm={6} md={4} key={res.id}>
              <Card sx={{ display: 'flex', flexDirection: 'column', height: '100%', borderRadius: 2, boxShadow: 3 }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" component="h2" gutterBottom>
                    {res.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {res.description}
                  </Typography>
                </CardContent>
                {res.link && (
                  <CardActions>
                    <Link href={res.link} target="_blank" rel="noopener noreferrer" sx={{ textDecoration: 'none', width: '100%' }}>
                      <Button fullWidth variant="contained" startIcon={<ArticleIcon />}>
                        {t('view_resource_link')}
                      </Button>
                    </Link>
                  </CardActions>
                )}
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default ResourcesPage;