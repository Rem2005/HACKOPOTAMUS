// server/index.js
const express = require('express');
const { RtcTokenBuilder, RtcRole } = require('agora-access-token');
const cors = require('cors');
const app = express();
const port = 3001;

app.use(express.json());
app.use(cors());

const APP_ID = '01702b01bf2d45ab98aa5cd85573e444';
const APP_CERTIFICATE = '14f12ece47ea4a5c9097acb0b67bbe0a';

app.get('/api/token', (req, res) => {
  const { channelName, uid } = req.query;

  if (!channelName) {
    return res.status(400).json({ error: 'channelName is required' });
  }

  const currentTimestamp = Math.floor(Date.now() / 1000);
  const expirationTimeInSeconds = 3600;
  const role = RtcRole.PUBLISHER;

  const token = RtcTokenBuilder.buildTokenWithUid(
    APP_ID,
    APP_CERTIFICATE,
    channelName,
    uid || 0,
    role,
    currentTimestamp + expirationTimeInSeconds
  );

  res.json({ token });
});

app.get('/', (req, res) => {
  res.send('Token Server is Running');
});

app.listen(port, () => {
  console.log(`Token server running at http://localhost:${port}`);
});