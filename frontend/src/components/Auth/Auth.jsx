import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory, useLocation } from 'react-router-dom';
import { loginUser, registerUser } from '../../actions/auth';
import { AUTH_ERROR_OCCURRED } from '../../constants/actions';
import { forgotPassword as apiForgotPassword, verifyResetOtp as apiVerifyResetOtp, resetPassword as apiResetPassword } from '../../api';
import avatarImg from '../../assets/images/avatar.jpg';
import dollarSign from '../../assets/images/dollar-sign.svg';
import graphUp from '../../assets/images/graph-up-black.svg';

const initialState = { firstName: '', lastName: '', email: '', password: '' };

const Auth = () => {
  const errors = useSelector((state) => state.authErrorsReducer);
  const [form, setForm] = useState(initialState);
  const [isLoading, setIsLoading] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPasswordReset, setConfirmPasswordReset] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const dispatch = useDispatch();
  const history = useHistory();
  const { state } = useLocation();

  useEffect(() => {
    dispatch({ type: AUTH_ERROR_OCCURRED, payload: '' });
    return () => dispatch({ type: AUTH_ERROR_OCCURRED, payload: '' });
  }, [dispatch]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e && e.preventDefault();
    setIsLoading(true);
    dispatch({ type: AUTH_ERROR_OCCURRED, payload: '' });
    if (isSignup) {
      dispatch(registerUser(form, history, state));
    } else {
      dispatch(loginUser(form, history, state));
    }
    setIsLoading(false);
  }

  const toggleMode = () => {
    setForm(initialState);
    setIsSignup((s) => !s);
    setForgotMode(false);
    dispatch({ type: AUTH_ERROR_OCCURRED, payload: '' });
  }

  const sendForgot = async (e) => {
    e && e.preventDefault();
    if (!forgotEmail) {
      dispatch({ type: AUTH_ERROR_OCCURRED, payload: 'Please enter your email.' });
      return;
    }
    setForgotLoading(true);
    try {
      await apiForgotPassword({ email: forgotEmail });
      setForgotSent(true);
      setOtp('');
      setOtpVerified(false);
      dispatch({ type: AUTH_ERROR_OCCURRED, payload: '' });
    } catch (err) {
      if (err.response) dispatch({ type: AUTH_ERROR_OCCURRED, payload: err.response.data.message });
      else dispatch({ type: AUTH_ERROR_OCCURRED, payload: 'Auth server is down!' });
    } finally { setForgotLoading(false); }
  }

  const verifyOtp = async (e) => {
    e && e.preventDefault();
    if (!otp) {
      dispatch({ type: AUTH_ERROR_OCCURRED, payload: 'Please enter the verification code.' });
      return;
    }
    setOtpLoading(true);
    try {
      await apiVerifyResetOtp({ email: forgotEmail, otp });
      setOtpVerified(true);
      dispatch({ type: AUTH_ERROR_OCCURRED, payload: '' });
    } catch (err) {
      if (err.response) dispatch({ type: AUTH_ERROR_OCCURRED, payload: err.response.data.message });
      else dispatch({ type: AUTH_ERROR_OCCURRED, payload: 'Auth server is down!' });
    } finally { setOtpLoading(false); }
  }

  const doResetPassword = async (e) => {
    e && e.preventDefault();
    if (!newPassword || !confirmPasswordReset) {
      dispatch({ type: AUTH_ERROR_OCCURRED, payload: 'Please enter and confirm your new password.' });
      return;
    }
    setResetLoading(true);
    try {
      await apiResetPassword({ token: otp, newPassword, newPasswordConfirmed: confirmPasswordReset });
      // reset successful - clear states and exit forgot mode
      setForgotMode(false);
      setForgotEmail('');
      setForgotSent(false);
      setOtp('');
      setOtpVerified(false);
      setNewPassword('');
      setConfirmPasswordReset('');
      dispatch({ type: AUTH_ERROR_OCCURRED, payload: '' });
    } catch (err) {
      if (err.response) dispatch({ type: AUTH_ERROR_OCCURRED, payload: err.response.data.message });
      else dispatch({ type: AUTH_ERROR_OCCURRED, payload: 'Auth server is down!' });
    } finally { setResetLoading(false); }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 p-6">
  <div className="w-full max-w-7xl bg-white dark:bg-gray-900 rounded-2xl shadow-xl overflow-hidden flex transition-all duration-700" style={{ minHeight: '600px' }}>
        {/* Left panel - either sign-in form or prompt when in signup mode */}
  <div className={`w-1/2 p-14 flex flex-col justify-center relative transition-transform duration-500 ${isSignup ? 'translate-x-0 bg-gradient-to-br from-blue-400 via-blue-600 to-indigo-700 animated-gradient text-white text-on-gradient' : ''}`}>
          {/* Graph image in signup blue panel */}
          {isSignup && (
            <div className="flex flex-col items-center mb-6">
              <img src={graphUp} alt="upgoing graph" className="w-20 h-12 opacity-90" />
            </div>
          )}
          {!isSignup ? (
            <form onSubmit={submit} className="space-y-4">
              <div className="flex flex-col items-center">
                <img src={avatarImg} alt="avatar" className="w-20 h-20 rounded-full mb-4" />
                <h2 className={`text-2xl font-bold ${isSignup ? 'text-white text-on-gradient' : 'text-gray-800 dark:text-white'}`}>
                  <svg className="inline-block mr-2 -mt-1 w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c.657 0 1-.672 1-1.5S12.657 8 12 8s-1 .672-1 1.5S11.343 11 12 11z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 11v6a2 2 0 002 2h12a2 2 0 002-2v-6" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0v4" /></svg>
                  Sign In
                </h2>
              </div>
              <p className={`text-sm ${isSignup ? 'text-white text-on-gradient' : 'text-gray-900 dark:text-gray-500'}`}>Welcome back — sign in to continue.</p>
              <input name="email" value={form.email} onChange={handleChange} required placeholder="Email" type="email" className="w-full px-3 py-2 rounded-md border text-black" />
              <input name="password" value={form.password} onChange={handleChange} required placeholder="Password" type="password" className="w-full px-3 py-2 rounded-md border text-black" />
                <div className="flex items-center justify-between">
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg">Sign In</button>
                <button type="button" onClick={() => { setForgotMode((f) => !f); setForgotSent(false); dispatch({ type: AUTH_ERROR_OCCURRED, payload: '' }); }} className={`text-sm ${isSignup ? 'text-white' : 'text-blue-600'}`}>Forgot password?</button>
              </div>
              {forgotMode && (
                <div className="mt-4">
                  {!forgotSent && (
                    <>
                      <input value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} placeholder="Your email" className="w-full px-3 py-2 rounded-md border text-black" />
                      <div className="mt-3 flex gap-2">
                        <button onClick={sendForgot} disabled={forgotLoading} className="px-4 py-2 bg-indigo-600 text-white rounded-md">Send code</button>
                        <button onClick={() => { setForgotMode(false); setForgotEmail(''); dispatch({ type: AUTH_ERROR_OCCURRED, payload: '' }); }} type="button" className="px-4 py-2 border rounded-md">Cancel</button>
                      </div>
                    </>
                  )}

                  {forgotSent && !otpVerified && (
                    <>
                      <p className="mt-2 text-sm text-green-600">A verification code has been sent to that email (check server logs if email delivery is not configured).</p>
                      <input value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter verification code" className="w-full mt-3 px-3 py-2 rounded-md border text-black" />
                      <div className="mt-3 flex gap-2">
                        <button onClick={verifyOtp} disabled={otpLoading} className="px-4 py-2 bg-green-600 text-white rounded-md">Verify code</button>
                        <button onClick={() => { setForgotMode(false); setForgotEmail(''); setForgotSent(false); setOtp(''); dispatch({ type: AUTH_ERROR_OCCURRED, payload: '' }); }} type="button" className="px-4 py-2 border rounded-md">Cancel</button>
                      </div>
                    </>
                  )}

                  {forgotSent && otpVerified && (
                    <>
                      <p className="mt-2 text-sm text-green-600">Code verified — enter a new password below.</p>
                      <input value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password" type="password" className="w-full mt-3 px-3 py-2 rounded-md border text-black" />
                      <input value={confirmPasswordReset} onChange={(e) => setConfirmPasswordReset(e.target.value)} placeholder="Confirm new password" type="password" className="w-full mt-2 px-3 py-2 rounded-md border text-black" />
                      <div className="mt-3 flex gap-2">
                        <button onClick={doResetPassword} disabled={resetLoading} className="px-4 py-2 bg-indigo-600 text-white rounded-md">Reset password</button>
                        <button onClick={() => { setForgotMode(false); setForgotEmail(''); setForgotSent(false); setOtp(''); setOtpVerified(false); dispatch({ type: AUTH_ERROR_OCCURRED, payload: '' }); }} type="button" className="px-4 py-2 border rounded-md">Cancel</button>
                      </div>
                    </>
                  )}
                </div>
              )}
              {errors && !isSignup && <p className="text-sm text-red-600">{errors}</p>}
            </form>
          ) : (
            <div className="text-center welcome-prompt">
              <h3 className="text-xl font-semibold text-white">Welcome Back!</h3>
              <p className="mt-3 text-sm text-white">Already have an account? Click below to switch to sign in.</p>
              <button onClick={toggleMode} className="mt-6 px-4 py-2 bg-white border rounded-lg text-blue-600 dark:text-gray-500 hover:bg-gray-50">Sign In</button>
            </div>
          )}
        </div>

        {/* Right panel - either sign-up prompt or the signup form when toggled */}
  <div className={`w-1/2 p-14 flex flex-col justify-center transition-transform duration-500 ${isSignup ? 'bg-gray-50 dark:bg-gray-800 opacity-100' : 'bg-gradient-to-br from-blue-400 via-blue-600 to-indigo-700 animated-gradient text-white text-on-gradient'}`}>
          {/* Dollar sign in sign-in blue panel (right side) */}
          {!isSignup && (
            <div className="flex flex-col items-center mb-6">
              <img src={dollarSign} alt="dollar sign" className="w-14 h-14 opacity-90" />
            </div>
          )}
          {isSignup ? (
            <form onSubmit={submit} className="space-y-4">
              <h2 className={`text-2xl font-bold ${!isSignup ? 'text-white text-on-gradient' : 'text-gray-800 dark:text-white'}`}>Create Account</h2>
              <p className={`text-sm ${!isSignup ? 'text-white text-on-gradient' : 'text-gray-500'}`}>Sign up and start trading.</p>
              <input name="firstName" value={form.firstName} onChange={handleChange} required placeholder="First name" className="w-full px-3 py-2 rounded-md border text-black" />
              <input name="lastName" value={form.lastName} onChange={handleChange} required placeholder="Last name" className="w-full px-3 py-2 rounded-md border text-black" />
              <input name="email" value={form.email} onChange={handleChange} required placeholder="Email" type="email" className="w-full px-3 py-2 rounded-md border text-black" />
              <input name="password" value={form.password} onChange={handleChange} required placeholder="Password" type="password" className="w-full px-3 py-2 rounded-md border text-black" />
              <div className="flex items-center justify-between">
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg">Sign Up</button>
                <button type="button" onClick={toggleMode} className={`text-sm ${isSignup ? 'text-gray-600 dark:text-gray-500' : 'text-white text-on-gradient'}`}>Have an account? Sign In</button>
              </div>
              {errors && isSignup && <p className="text-sm text-red-600">{errors}</p>}
            </form>
          ) : (
            <div className="text-center">
              <h3 className={`text-xl font-semibold ${!isSignup ? 'text-white text-on-gradient dark:text-white' : 'text-gray-800 dark:text-white'}`}>New here?</h3>
              <p className={`mt-3 text-sm ${!isSignup ? 'text-white text-on-gradient dark:text-white' : 'text-gray-900 dark:text-gray-500'}`}>Create an account to start trading virtual stocks.</p>
              <button onClick={toggleMode} className="mt-6 px-4 py-2 bg-white border rounded-lg text-blue-600 dark:text-gray-500 hover:bg-gray-50">Create Account</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Auth;