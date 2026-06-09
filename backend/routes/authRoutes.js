const express = require('express');
const passport = require('passport');
const { manualLogin, register } = require('../controllers/authController');
const router = express.Router();

// Manual login route
router.post('/login', manualLogin);

// Manual registration route
router.post('/register', register);

router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    prompt: 'select_account'   
  })
);

// @desc    Google auth callback
// @route   GET /auth/google/callback
router.get(
  '/google/callback',
  passport.authenticate('google', {
    session: false,
    failureRedirect: '/'
  }),
  (req, res) => {
    const token = req.user.token;

    
    res.redirect(`http://localhost:3000/auth/success?token=${token}`);
  }
);

module.exports = router;
