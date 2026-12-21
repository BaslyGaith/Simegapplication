require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const cookieParser = require('cookie-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(cookieParser());

// Serve static frontend files
app.use(express.static(path.join(__dirname, '/')));

// --- Whop OAuth Environment Variables ---
const WHOP_CLIENT_ID = process.env.WHOP_CLIENT_ID;
const WHOP_CLIENT_SECRET = process.env.WHOP_CLIENT_SECRET;
const WHOP_REDIRECT_URI = process.env.WHOP_REDIRECT_URI;

// --- Authentication Route: Redirect to Whop ---
app.get('/api/auth/whop/login', (req, res) => {
    // Generate Whop OAuth URL
    const whopAuthUrl = `https://whop.com/oauth?client_id=${WHOP_CLIENT_ID}&redirect_uri=${encodeURIComponent(WHOP_REDIRECT_URI)}&response_type=code`;
    res.redirect(whopAuthUrl);
});

// --- Authentication Route: Callback ---
app.get('/api/auth/whop/callback', async (req, res) => {
    const { code } = req.query;

    if (!code) {
        return res.status(400).send('No authorization code provided.');
    }

    try {
        // 1. Exchange code for access token
        const tokenResponse = await axios.post('https://whop.com/api/v2/oauth/token', {
            client_id: WHOP_CLIENT_ID,
            client_secret: WHOP_CLIENT_SECRET,
            grant_type: 'authorization_code',
            code,
            redirect_uri: WHOP_REDIRECT_URI
        });

        const accessToken = tokenResponse.data.access_token;

        // 2. We can save this token in a secure httpOnly cookie
        res.cookie('whop_token', accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 24 * 60 * 60 * 1000 // 1 day
        });

        // Redirect back to the frontend
        res.redirect('/?login=success');

    } catch (error) {
        console.error('Whop OAuth verification failed:', error?.response?.data || error.message);
        res.redirect('/?login=failed');
    }
});

// --- Verify PRO Status logic ---
async function isUserPro(req) {
    const token = req.cookies.whop_token;
    if (!token) return false;

    // Wait, you can verify via Whop API if this user has an active membership for our product.
    // Example (mocked since we don't have the real company/product IDs yet):
    /*
    try {
        const response = await axios.get('https://api.whop.com/api/v2/me', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        // Check memberships response here...
        // return true if the user owns the CashCopy Pro pass
        return true;
    } catch(err) {
        return false;
    }
    */
    
    // For now, if they have a token, we consider them authenticated 
    return true;
}

// --- Main AI Generation Proxy ---
app.post('/api/generate', async (req, res) => {
    try {
        const { messages, temperature, max_tokens, top_p, model } = req.body;
        
        // 1. Security / Authentication Check
        // If we want to strictly limit non-PRO users, we can track IPs here or rely on the frontend limits.
        const isPro = await isUserPro(req);
        
        // You could enforce backend rate limits here if !isPro.

        // 2. Proxy request to Groq, hiding our API key
        if (!process.env.GROQ_API_KEY) {
            return res.status(500).json({ error: { message: "GROQ API Key is missing on the server."} });
        }

        const response = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
            model: model || 'llama3-8b-8192',
            messages,
            temperature: temperature || 0.85,
            max_tokens: max_tokens || 2000,
            top_p: top_p || 0.9,
        }, {
            headers: {
                'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });

        // 3. Return the response to the client
        res.json(response.data);

    } catch (error) {
        console.error('Groq Proxy Error:', error?.response?.data || error.message);
        res.status(error?.response?.status || 500).json({
            error: {
                message: error?.response?.data?.error?.message || 'Internal Server Error'
            }
        });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 CashCopy AI Server running on http://localhost:${PORT}`);
});
