const express = require('express');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static('public'));
app.use(session({
    secret: 'your-secret-key-change-this-in-production',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // Set to true in production with HTTPS
}));

// In-memory user storage (use a database in production)
const users = new Map();

// Routes

// Home page
app.get('/', (req, res) => {
    if (req.session.authenticated) {
        res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
    } else {
        res.sendFile(path.join(__dirname, 'public', 'index.html'));
    }
});

// Registration page
app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

// Login page
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Setup 2FA page
app.get('/setup-2fa', (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/login');
    }
    res.sendFile(path.join(__dirname, 'public', 'setup-2fa.html'));
});

// Register new user
app.post('/api/register', async (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password required' });
    }
    
    if (users.has(username)) {
        return res.status(400).json({ error: 'User already exists' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    users.set(username, {
        password: hashedPassword,
        totpSecret: null,
        totpEnabled: false
    });
    
    req.session.userId = username;
    res.json({ success: true, message: 'User registered successfully' });
});

// Generate TOTP secret and QR code
app.post('/api/generate-secret', (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
    }
    
    const user = users.get(req.session.userId);
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    // Generate secret
    const secret = speakeasy.generateSecret({
        name: `Microsoft Auth Demo (${req.session.userId})`,
        issuer: 'Microsoft Auth Demo',
        length: 32
    });
    
    // Store the secret temporarily (will be confirmed later)
    user.tempTotpSecret = secret.base32;
    
    // Generate QR code
    QRCode.toDataURL(secret.otpauth_url, (err, data_url) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to generate QR code' });
        }
        
        res.json({
            secret: secret.base32,
            qrCode: data_url,
            manualEntryKey: secret.base32
        });
    });
});

// Verify and enable TOTP
app.post('/api/verify-setup', (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Not authenticated' });
    }
    
    const { token } = req.body;
    const user = users.get(req.session.userId);
    
    if (!user || !user.tempTotpSecret) {
        return res.status(400).json({ error: 'No setup in progress' });
    }
    
    // Verify the token
    const verified = speakeasy.totp.verify({
        secret: user.tempTotpSecret,
        encoding: 'base32',
        token: token,
        window: 2 // Allow some time drift
    });
    
    if (verified) {
        // Enable TOTP for the user
        user.totpSecret = user.tempTotpSecret;
        user.totpEnabled = true;
        delete user.tempTotpSecret;
        
        res.json({ success: true, message: 'TOTP setup completed successfully' });
    } else {
        res.status(400).json({ error: 'Invalid token' });
    }
});

// Login with username/password
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password required' });
    }
    
    const user = users.get(username);
    
    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    if (user.totpEnabled) {
        // Store user info for 2FA verification
        req.session.pendingUserId = username;
        res.json({ requireTotp: true, message: 'Please enter your authenticator code' });
    } else {
        // Login successful without 2FA
        req.session.authenticated = true;
        req.session.userId = username;
        res.json({ success: true, message: 'Login successful' });
    }
});

// Verify TOTP token for login
app.post('/api/verify-totp', (req, res) => {
    const { token } = req.body;
    
    if (!req.session.pendingUserId) {
        return res.status(400).json({ error: 'No login in progress' });
    }
    
    const user = users.get(req.session.pendingUserId);
    
    if (!user || !user.totpEnabled) {
        return res.status(400).json({ error: 'TOTP not enabled for this user' });
    }
    
    // Verify the token
    const verified = speakeasy.totp.verify({
        secret: user.totpSecret,
        encoding: 'base32',
        token: token,
        window: 2 // Allow some time drift
    });
    
    if (verified) {
        // Complete login
        req.session.authenticated = true;
        req.session.userId = req.session.pendingUserId;
        delete req.session.pendingUserId;
        
        res.json({ success: true, message: 'Login successful' });
    } else {
        res.status(400).json({ error: 'Invalid authenticator code' });
    }
});

// Logout
app.post('/api/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to logout' });
        }
        res.json({ success: true, message: 'Logged out successfully' });
    });
});

// Get user info
app.get('/api/user', (req, res) => {
    if (!req.session.authenticated) {
        return res.status(401).json({ error: 'Not authenticated' });
    }
    
    const user = users.get(req.session.userId);
    res.json({
        username: req.session.userId,
        totpEnabled: user.totpEnabled
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('Microsoft Authenticator Login System');
    console.log('');
    console.log('Instructions:');
    console.log('1. Go to http://localhost:3000');
    console.log('2. Register a new account');
    console.log('3. Set up Microsoft Authenticator with the QR code');
    console.log('4. Login with your credentials and authenticator code');
});