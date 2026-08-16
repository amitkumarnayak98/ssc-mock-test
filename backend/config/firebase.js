const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getDatabase } = require('firebase-admin/database');
// const serviceAccount = require('../serviceAccountKey.json');


// Check if running on Render (reads from Environment Variable), otherwise use the local file
let serviceAccount;
if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
} else {
  serviceAccount = require('../serviceAccountKey.json');
}

const firebaseApp = initializeApp({
  credential: cert(serviceAccount),
  databaseURL: "https://ssc-mock-portal-default-rtdb.asia-southeast1.firebasedatabase.app"
});

const auth = getAuth(firebaseApp);
const db = getDatabase(firebaseApp);

module.exports = { auth, db };