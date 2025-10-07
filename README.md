# Microsoft Authenticator Login System

A secure web authentication system that uses Microsoft Authenticator app for Two-Factor Authentication (2FA) using TOTP (Time-based One-Time Password).

## Features

- ✅ User registration and login
- 🔐 Two-Factor Authentication (2FA) with TOTP
- 📱 Microsoft Authenticator integration
- 🔒 Secure session management
- 📊 User dashboard with security status
- 🎨 Modern, responsive UI

## Prerequisites

- Node.js (v14 or higher)
- npm (Node Package Manager)
- Microsoft Authenticator app on your phone

## Installation

1. **Clone or download this project**
   ```bash
   cd "d:\Programming\program exercise\backend\microsoft authentication"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```
   
   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

4. **Open your browser**
   ```
   http://localhost:3000
   ```

## How to Use

### 1. Register a New Account
- Go to http://localhost:3000
- Click "Register"
- Enter a username and password
- Click "Register"

### 2. Set Up Microsoft Authenticator
After registration, you'll be redirected to the 2FA setup page:

- **Option 1: QR Code (Recommended)**
  1. Open Microsoft Authenticator app on your phone
  2. Tap the "+" button to add a new account
  3. Select "Other account" or "Work or school account"
  4. Scan the QR code displayed on the screen
  
- **Option 2: Manual Entry**
  1. Open Microsoft Authenticator app on your phone
  2. Tap the "+" button → "Other account"
  3. Enter the account name manually
  4. Copy the secret key from the webpage and paste it in the app

### 3. Verify Setup
- Look at your Microsoft Authenticator app
- Find the 6-digit code for your new account
- Enter the code on the webpage
- Click "Complete Setup"

### 4. Login with 2FA
- Go to the login page
- Enter your username and password
- You'll be prompted for the authenticator code
- Open Microsoft Authenticator app
- Enter the current 6-digit code
- Click "Verify Code"

## Project Structure

```
microsoft authentication/
├── server.js                 # Main server file
├── package.json             # Dependencies and scripts
├── README.md               # This file
└── public/                 # Frontend files
    ├── index.html          # Home page
    ├── register.html       # Registration page
    ├── login.html          # Login page
    ├── setup-2fa.html      # 2FA setup page
    └── dashboard.html      # Secure dashboard
```

## API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - Login with username/password
- `POST /api/verify-totp` - Verify TOTP code for login
- `POST /api/logout` - Logout user

### 2FA Setup
- `POST /api/generate-secret` - Generate TOTP secret and QR code
- `POST /api/verify-setup` - Verify and enable TOTP

### User Info
- `GET /api/user` - Get current user information

## Security Features

1. **Password Hashing**: Uses bcryptjs for secure password storage
2. **Session Management**: Secure session handling with express-session
3. **TOTP Security**: 30-second time windows with 2-step verification tolerance
4. **Input Validation**: Validates all user inputs
5. **Error Handling**: Secure error messages without information leakage

## Technology Stack

- **Backend**: Node.js, Express.js
- **Authentication**: Speakeasy (TOTP), bcryptjs (password hashing)
- **Session**: express-session
- **QR Code**: qrcode package
- **Frontend**: Vanilla HTML, CSS, JavaScript

## Production Considerations

Before deploying to production:

1. **Change the session secret** in `server.js`
2. **Use HTTPS** and set `cookie.secure = true`
3. **Use a proper database** instead of in-memory storage
4. **Add rate limiting** for login attempts
5. **Add CSRF protection**
6. **Set up proper logging**
7. **Use environment variables** for configuration

## Troubleshooting

### Common Issues

1. **"Invalid token" error**
   - Make sure your phone's time is synchronized
   - Try the code again (codes change every 30 seconds)
   - Check that you're using the correct account in the app

2. **QR Code not scanning**
   - Use the manual entry method instead
   - Copy the secret key carefully
   - Make sure you're adding an "Other account" type

3. **Server not starting**
   - Make sure Node.js is installed
   - Run `npm install` to install dependencies
   - Check if port 3000 is available

### Tips

- Codes in Microsoft Authenticator change every 30 seconds
- You have a small time window (±1 minute) for code acceptance
- Keep your phone's time synchronized for best results
- Save backup codes if implementing in production

## License

MIT License - feel free to use this code for your projects!

## Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Make sure all dependencies are installed
3. Verify your phone's time is synchronized
4. Try refreshing the page and logging in again