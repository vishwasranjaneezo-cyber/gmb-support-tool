require('dotenv').config();
const express = require('express');
const { OAuth2Client } = require('google-auth-library');

const app = express();

const client = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    'http://localhost:3000/callback'
);

app.use(express.static('public'));

app.get('/auth/google', (req, res) => {
    const authUrl = client.generateAuthUrl({
        access_type: 'offline',
        scope: [
            'https://www.googleapis.com/auth/userinfo.profile',
            'https://www.googleapis.com/auth/userinfo.email',
            'https://www.googleapis.com/auth/business.manage'
        ],
    });
    res.redirect(authUrl);
});

app.get('/callback', async (req, res) => {
    const { code } = req.query;
    try {
        const { tokens } = await client.getToken(code);
        client.setCredentials(tokens);
        
        // Login hone ke baad seedha GBP locations fetch karne ki koshish karenge
        res.send(`
            <h1>Badhai ho! Google login safaltapurvak ho gaya hai! 🎉</h1>
            <p>Ab aap apne Google Business Profile ki locations yahan dekh sakte hain:</p>
            <a href="/locations" style="padding: 10px 20px; background: #4285F4; color: white; text-decoration: none; border-radius: 4px;">Fetch GBP Locations</a>
        `);
    } catch (error) {
        console.error('Error getting tokens:', error);
        res.status(500).send('Authentication failed.');
    }
});

// Google Business Profile locations fetch karne ka route
app.get('/locations', async (req, res) => {
    try {
        const accessToken = (await client.getAccessToken()).token;
        
        // Google My Business API call
        const fetch = (await import('node-fetch')).default;
        
        // Pehle account ID nikalte hain
        const accountResponse = await fetch('https://mybusinessaccountmanagement.googleapis.com/v1/accounts', {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        const accountData = await accountResponse.json();
        
        res.json(accountData);
    } catch (error) {
        console.error('Error fetching locations:', error);
        res.status(500).send('Locations fetch karne mein error aaya hai.');
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server ekdam badhiya chal raha hai!`);
    console.log(`Apna browser kholein aur is link par jayen: http://localhost:${PORT}`);
});