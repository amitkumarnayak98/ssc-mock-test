// const express = require('express');
// const cors = require('cors');
// const admin = require('firebase-admin');
// const cookieParser = require('cookie-parser');
// require('dotenv').config();

// // 1. Initialize Firebase Admin
// const serviceAccount = require('./serviceAccountKey.json');

// admin.initializeApp({
//   credential: admin.credential.cert(serviceAccount),
//   databaseURL: 'https://ssc-mock-portal-default-rtdb.asia-southeast1.firebasedatabase.app',
// });

// const app = express();
// const PORT = process.env.PORT || 3000;

// // 2. Configure Middleware
// app.use(
//   cors({
//     origin: 'http://localhost:4200', // Strictly allow only your Angular app
//     credentials: true, // Crucial: Allows cookies to be sent back and forth
//   }),
// );
// app.use(express.json());
// app.use(cookieParser());
// // --- SECURE AUTHENTICATION ROUTES ---

// // 1. Login Route: Converts a client token into a secure HttpOnly Session Cookie
// app.post('/api/login', async (req, res) => {
//   const idToken = req.body.idToken.toString();

//   // Set session expiration to 5 days
//   const expiresIn = 60 * 60 * 24 * 5 * 1000;

//   try {
//     // Create the session cookie using Firebase Admin
//     const sessionCookie = await admin.auth().createSessionCookie(idToken, { expiresIn });

//     // Set the cookie securely. (Set secure: true if using HTTPS in production)
//     const options = { maxAge: expiresIn, httpOnly: true, secure: false, path: '/' };

//     res.cookie('session', sessionCookie, options);
//     res.json({ status: 'success', message: 'Secure session established' });
//   } catch (error) {
//     console.error('Session creation failed:', error);
//     res.status(401).send('UNAUTHORIZED REQUEST!');
//   }
// });

// // 2. Logout Route: Destroys the cookie
// app.post('/api/logout', (req, res) => {
//   res.clearCookie('session');
//   res.json({ status: 'success', message: 'Logged out successfully' });
// });

// // 3. A Simple Test Route
// app.get('/api/status', (req, res) => {
//   res.json({
//     status: 'success',
//     message: 'BFF Server is running securely and connected to Firebase Admin!',
//   });
// });

// // --- DATABASE CONFIGURATION ---
// const db = admin.database();

// // --- SECURITY MIDDLEWARE ---
// // This intercepts every API call to ensure the user has a valid cookie
// const checkAuth = async (req, res, next) => {
//   const sessionCookie = req.cookies.session || '';
//   try {
//     const decodedClaims = await admin.auth().verifySessionCookie(sessionCookie, true);
//     req.user = decodedClaims;
//     next(); // Cookie is valid, proceed to the route
//   } catch (error) {
//     res.status(401).send('Unauthorized. Please log in again.');
//   }
// };

// // --- ADMIN DASHBOARD ROUTES ---
// // 1. Get Metadata
// app.get('/api/metadata', checkAuth, async (req, res) => {
//   try {
//     const snapshot = await db.ref('exam_metadata').once('value');
//     res.json(snapshot.val() || { reasoning: 0, english: 0, maths: 0, general_studies: 0 });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // 2. Update Metadata
// app.put('/api/metadata', checkAuth, async (req, res) => {
//   try {
//     await db.ref('exam_metadata').set(req.body);
//     res.json({ status: 'success' });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // 3. Save New Exam Set
// app.put('/api/exam/:subject/:version', checkAuth, async (req, res) => {
//   try {
//     const { subject, version } = req.params;
//     await db.ref(`${subject}${version}`).set(req.body);
//     res.json({ status: 'success' });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // --- STUDENT EXAM ROUTES ---
// // 4. Fetch the 4 sections simultaneously for the Quiz
// app.get('/api/exam-set/:setId', checkAuth, async (req, res) => {
//   try {
//     const { setId } = req.params;
//     // The BFF fetches all four sections in parallel directly from Firebase
//     const [reasoning, english, maths, gs] = await Promise.all([
//       db.ref(`reasoning${setId}`).once('value'),
//       db.ref(`english${setId}`).once('value'),
//       db.ref(`maths${setId}`).once('value'),
//       db.ref(`general_studies${setId}`).once('value'),
//     ]);

//     // Bundle it together and send it down to Angular
//     res.json({
//       reasoning: reasoning.val(),
//       english: english.val(),
//       maths: maths.val(),
//       gs: gs.val(),
//     });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // 4. Start the Server
// app.listen(PORT, () => {
//   console.log(`🚀 BFF Server running on http://localhost:${PORT}`);
// });

// const express = require('express');
// const cors = require('cors');
// const cookieParser = require('cookie-parser');
// require('dotenv').config();

// // 1. MODERN FIREBASE ADMIN IMPORTS
// const { initializeApp, cert } = require('firebase-admin/app');
// const { getAuth } = require('firebase-admin/auth');
// const { getDatabase } = require('firebase-admin/database');

// const serviceAccount = require('./serviceAccountKey.json');

// // 2. INITIALIZE APP SECURELY
// const firebaseApp = initializeApp({
//   credential: cert(serviceAccount), // Notice how much cleaner this is now!
//   databaseURL: "https://ssc-mock-portal-default-rtdb.asia-southeast1.firebasedatabase.app"
// });

// // Create our Auth and Database instances
// const auth = getAuth(firebaseApp);
// const db = getDatabase(firebaseApp);

// const app = express();
// const PORT = process.env.PORT || 3000;

// // --- CONFIGURE MIDDLEWARE ---
// app.use(cors({
//   origin: 'http://localhost:4200', // Strictly allow only your Angular app
//   credentials: true                // Crucial: Allows cookies to be sent back and forth
// }));
// app.use(express.json());
// app.use(cookieParser());

// // --- STATUS ROUTE ---
// app.get('/api/status', (req, res) => {
//   res.json({ status: 'success', message: 'BFF Server is running securely with the Modern API!' });
// });

// // --- SECURE AUTHENTICATION ROUTES ---
// app.post('/api/login', async (req, res) => {
//   const idToken = req.body.idToken.toString();
//   const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days

//   try {
//     const sessionCookie = await auth.createSessionCookie(idToken, { expiresIn });
//     const options = { maxAge: expiresIn, httpOnly: true, secure: false, path: '/' };

//     res.cookie('session', sessionCookie, options);
//     res.json({ status: 'success', message: 'Secure session established' });
//   } catch (error) {
//     console.error('Session creation failed:', error);
//     res.status(401).send('UNAUTHORIZED REQUEST!');
//   }
// });

// app.post('/api/logout', (req, res) => {
//   res.clearCookie('session');
//   res.json({ status: 'success', message: 'Logged out successfully' });
// });

// // --- SECURITY MIDDLEWARE ---
// const checkAuth = async (req, res, next) => {
//   const sessionCookie = req.cookies.session || '';
//   try {
//     const decodedClaims = await auth.verifySessionCookie(sessionCookie, true);
//     req.user = decodedClaims;
//     next();
//   } catch (error) {
//     res.status(401).send('Unauthorized. Please log in again.');
//   }
// };

// // --- ADMIN DASHBOARD ROUTES ---
// app.get('/api/metadata', checkAuth, async (req, res) => {
//   try {
//     const snapshot = await db.ref('exam_metadata').once('value');
//     res.json(snapshot.val() || { reasoning: 0, english: 0, maths: 0, general_studies: 0 });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// app.put('/api/metadata', checkAuth, async (req, res) => {
//   try {
//     await db.ref('exam_metadata').set(req.body);
//     res.json({ status: 'success' });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// app.put('/api/exam/:subject/:version', checkAuth, async (req, res) => {
//   try {
//     const { subject, version } = req.params;
//     await db.ref(`${subject}${version}`).set(req.body);
//     res.json({ status: 'success' });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // --- STUDENT EXAM ROUTES ---
// app.get('/api/exam-set/:setId', checkAuth, async (req, res) => {
//   try {
//     const { setId } = req.params;
//     const [reasoning, english, maths, gs] = await Promise.all([
//       db.ref(`reasoning${setId}`).once('value'),
//       db.ref(`english${setId}`).once('value'),
//       db.ref(`maths${setId}`).once('value'),
//       db.ref(`general_studies${setId}`).once('value')
//     ]);

//     res.json({
//       reasoning: reasoning.val(),
//       english: english.val(),
//       maths: maths.val(),
//       gs: gs.val()
//     });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // --- START THE SERVER ---
// app.listen(PORT, () => {
//   console.log(`🚀 BFF Server running on http://localhost:${PORT}`);
// });

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();

// Import Routes
const authRoutes = require('./routes/authRoutes');
const examRoutes = require('./routes/examRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware Setup
app.use(
  cors({
    origin: [
      'http://localhost:4200',
      'https://amitkumarnayak98.github.io', // Notice there is no trailing slash here!
    ],
    // origin: 'http://localhost:4200',
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

// Status Route
app.get('/api/status', (req, res) => {
  res.json({ status: 'success', message: 'BFF Server is running cleanly!' });
});

// Register Routes
app.use('/api', authRoutes);
app.use('/api', examRoutes);

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Clean BFF Server running on http://localhost:${PORT}`);
});
