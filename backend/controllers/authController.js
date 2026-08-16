const { auth } = require('../config/firebase');

const login = async (req, res) => {
  const idToken = req.body.idToken.toString();
  const expiresIn = 60 * 60 * 24 * 5 * 1000;

  try {
    const sessionCookie = await auth.createSessionCookie(idToken, { expiresIn });
    const options = {
      maxAge: expiresIn,
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      path: '/',
    };

    res.cookie('session', sessionCookie, options);
    res.json({ status: 'success', message: 'Secure session established' });
  } catch (error) {
    console.error('Session creation failed:', error);
    res.status(401).send('UNAUTHORIZED REQUEST!');
  }
};

const logout = (req, res) => {
  res.clearCookie('session', {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    path: '/',
  });
  res.json({ status: 'success', message: 'Logged out successfully' });
};

module.exports = { login, logout };
