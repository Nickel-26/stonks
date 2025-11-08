import express from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from "dotenv";
import User from '../models/user.js';
import PurchasedStock from '../models/purchased_stock.js';
import Transaction from '../models/transaction.js';
import ActionLog from '../models/action_log.js';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

dotenv.config();
const jwtSecret = process.env.JWT_SECRET;
const router = express.Router();

// remove first transaction after a certain amount to keep logs clean
async function clearFirstLog(res, userId) {
  try {
    const countLogs = await ActionLog.find({ userId: userId }).countDocuments();
    if (countLogs > 20) {
      await ActionLog.findOneAndDelete({ userId: userId }, { sort: { loggedAt: 1 } });
    }
  } catch (error) {
    res.status(400).json({ message: "Failure to cleanup logs!" });
  }
}

export const registerUser = async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists." });
    }

    const salt = await bcrypt.genSalt(12);
    const passwordHashed = await bcrypt.hash(password, salt);
    const createdUser = await User.create({ email: email, password: passwordHashed, name: `${firstName} ${lastName}`, coins: 100000 });
    const token = jwt.sign({ email: createdUser.email, id: createdUser._id }, jwtSecret, { expiresIn: "15m" });

    const registerLog = new ActionLog({
      userId: createdUser._id,
      logAction: "REGISTER"
    });
    await registerLog.save();
    clearFirstLog(res, createdUser._id);

    const userResponse = {
      name: createdUser.name,
      email: createdUser.email,
      coins: createdUser.coins,
    }

    res.status(201).json({ result: userResponse, token: token });
  } catch (error) {
    res.status(500).json({ message: "An error occurred while registering the user." });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const existingUser = await User.findOne({ email });

    if (!existingUser) {
      return res.status(404).json({ message: "User doesn't exist." });
    }

    const passwordCorrect = await bcrypt.compare(password, existingUser.password);

    if (!passwordCorrect) {
      return res.status(400).json({ message: "Invalid login credentials." });
    }

    const token = jwt.sign({ email: existingUser.email, id: existingUser._id }, jwtSecret, { expiresIn: "15m" });

    const loginLog = new ActionLog({
      userId: existingUser._id,
      logAction: "LOGIN"
    });
    await loginLog.save();
    clearFirstLog(res, existingUser._id);

    const userResponse = {
      name: existingUser.name,
      email: existingUser.email,
      coins: existingUser.coins,
    }

    res.status(200).json({ result: userResponse, token: token });
  } catch (err) {
    res.status(500).json({ message: "An error occurred while registering the user." });
  }
};

export const getUserInfo = async (req, res) => {
  try {
    const userData = await User.findById(req.userId);

    const userResponse = {
      name: userData.name,
      email: userData.email,
      coins: userData.coins,
    }

    res.status(200).json(userResponse);
  } catch (error) {
    res.status(404).json({ message: "An error has occurred fetching the user requested." });
  }
};

export const updateUserName = async (req, res) => {
  try {
    const { firstName, lastName } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.userId)) {
      return res.status(404).send(`No user with id: ${req.userId}`);
    }

    if (req.userId === process.env.GUEST_ID) {
      return res.status(400).send({ message: "Not allowed to modify guest account!" });
    }

    await User.findByIdAndUpdate(req.userId, { name: `${firstName} ${lastName}` });
    const updatedUser = await User.findById(req.userId);


    const userResponse = {
      name: updatedUser.name,
      email: updatedUser.email,
      coins: updatedUser.coins,
    }

    res.status(200).json(userResponse);
  } catch (error) {
    res.status(404).json({ message: "An error has occurred updating your username." });
  }
};

export const updateUserCoins = async (req, res) => {
  try {
    const { amount } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.userId)) {
      return res.status(404).send(`No user with id: ${req.userId}`);
    }

    if (req.userId === process.env.GUEST_ID) {
      return res.status(400).send({ message: "Not allowed to modify guest account!" });
    }

    // increment coins atomically
    const updatedUser = await User.findByIdAndUpdate(req.userId, { $inc: { coins: Number(amount) } }, { new: true });

    const userResponse = {
      name: updatedUser.name,
      email: updatedUser.email,
      coins: updatedUser.coins,
    }

    // log the action
    const coinLog = new ActionLog({ userId: req.userId, logAction: `INCREASE_COINS +${amount}` });
    await coinLog.save();
    await clearFirstLog(res, req.userId);

    res.status(200).json(userResponse);
  } catch (error) {
    res.status(404).json({ message: "An error has occurred updating your coins." });
  }
};

export const updateUserPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, newPasswordConfirmed } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.userId)) {
      return res.status(404).send(`No user with id: ${req.userId}`);
    }

    if (req.userId === process.env.GUEST_ID) {
      return res.status(400).send({ message: "Not allowed to modify guest account!" });
    }

    if (newPassword !== newPasswordConfirmed) {
      return res.status(400).json({ message: "Passwords do not match!." });
    }

    const userData = await User.findById(req.userId);
    const passwordCorrect = await bcrypt.compare(currentPassword, userData.password);

    if (!passwordCorrect) {
      return res.status(400).json({ message: "Invalid old password!" });
    }

    const salt = await bcrypt.genSalt(12);
    const passwordHashed = await bcrypt.hash(newPassword, salt);

    await User.findByIdAndUpdate(req.userId, { password: passwordHashed });
    res.status(200).json({ message: "Password successfully updated!" });
  } catch (error) {
    res.status(404).json({ message: "An error has occurred updating your username." });
  }
};

export const sendForgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required.' });

    const user = await User.findOne({ email });
    if (!user) return res.status(200).json({ message: 'If that email is registered, a reset link has been sent.' });

    const token = crypto.randomBytes(32).toString('hex');
    const expires = Date.now() + (60 * 60 * 1000);

    user.resetPasswordToken = token;
    user.resetPasswordExpires = new Date(expires);
    await user.save();

    // Generate 6-digit OTP for verification
    const otp = (Math.floor(100000 + Math.random() * 900000)).toString();
    user.resetPasswordToken = otp;
    user.resetPasswordExpires = new Date(expires);
    await user.save();

    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
      // Dev mode: log the OTP instead of emailing it
      console.warn('SMTP not configured - OTP:', otp);
      return res.status(200).json({ message: 'If that email is registered, a reset code has been sent.' });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    const mailOptions = {
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: user.email,
      subject: 'Password reset code',
      text: `Your password reset code is: ${otp}. It is valid for 1 hour.`,
      html: `<p>Your password reset code is: <strong>${otp}</strong></p><p>It is valid for 1 hour.</p>`
    };

    await transporter.sendMail(mailOptions);

    res.status(200).json({ message: 'If that email is registered, a reset code has been sent.' });
  } catch (error) {
    console.error('Error sending reset email:', error);
    res.status(500).json({ message: 'An error occurred sending reset email.' });
  }
}

// POST /user/reset-password
export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword, newPasswordConfirmed } = req.body;
    if (!token || !newPassword || !newPasswordConfirmed) return res.status(400).json({ message: 'Missing required fields.' });
    if (newPassword !== newPasswordConfirmed) return res.status(400).json({ message: 'Passwords do not match.' });

    const user = await User.findOne({ resetPasswordToken: token, resetPasswordExpires: { $gt: new Date() } });
    if (!user) return res.status(400).json({ message: 'Invalid or expired token.' });

    const salt = await bcrypt.genSalt(12);
    const passwordHashed = await bcrypt.hash(newPassword, salt);
    user.password = passwordHashed;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.status(200).json({ message: 'Password reset successful.' });
  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({ message: 'An error occurred resetting password.' });
  }
}

export const verifyResetOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ message: 'Missing required fields.' });

    const user = await User.findOne({ email, resetPasswordToken: otp, resetPasswordExpires: { $gt: new Date() } });
    if (!user) return res.status(400).json({ message: 'Invalid or expired code.' });

    return res.status(200).json({ message: 'OTP verified.' });
  } catch (error) {
    console.error('Error verifying OTP:', error);
    return res.status(500).json({ message: 'An error occurred verifying the code.' });
  }
}

export const removeUser = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.userId)) {
      return res.status(404).send(`No user with id: ${req.userId}`);
    }

    if (req.userId === process.env.GUEST_ID) {
      return res.status(400).send({ message: "Not allowed to modify guest account!" });
    }

    await ActionLog.deleteMany({ userId: req.userId });
    await Transaction.deleteMany({ userId: req.userId });
    await PurchasedStock.deleteMany({ userId: req.userId });
    await User.findByIdAndDelete(req.userId);

    res.status(200).json({ message: "User successfully deleted!" });
  } catch (error) {
    res.status(404).json({ message: "An error has occurred removing the user." });
  }
}

export default router;
