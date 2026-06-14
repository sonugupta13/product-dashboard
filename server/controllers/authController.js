const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'super_secret_jwt_key_987654321', {
    expiresIn: '30d',
  });
};

exports.login = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Please provide email or phone number' });
    }

    const formattedEmail = email.trim().toLowerCase();
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    let user = await User.findOne({ email: formattedEmail });
    if (!user) {
      user = await User.create({ email: formattedEmail, isVerified: false });
    }

    user.otp = otp;
    user.isVerified = false; 
    await user.save();

    console.log('\n==================================================');
    console.log(`🔑 OTP FOR USER [${formattedEmail}]: ${otp}`);
    console.log('==================================================\n');

    res.status(200).json({
      success: true,
      message: 'OTP sent successfully',
      otp // Return OTP in response payload for dev testing ease
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Please provide email and OTP' });
    }

    const formattedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: formattedEmail });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.otp !== otp.toString()) {
      return res.status(400).json({ success: false, message: 'Invalid OTP. Please try again.' });
    }

    user.isVerified = true;
    user.otp = null;
    await user.save();

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
      token,
      user: {
        id: user._id,
        email: user.email,
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({ success: false, message: 'Server error during OTP verification' });
  }
};
