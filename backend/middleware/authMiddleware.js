const { auth } = require('../config/firebase');

const checkAuth = async (req, res, next) => {
  const sessionCookie = req.cookies.session || '';
  try {
    const decodedClaims = await auth.verifySessionCookie(sessionCookie, true);
    req.user = decodedClaims;
    next(); 
  } catch (error) {
    res.status(401).send('Unauthorized. Please log in again.');
  }
};

module.exports = checkAuth;