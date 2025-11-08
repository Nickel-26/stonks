import React, { useState, useEffect } from 'react';
import { useLocation, useHistory } from 'react-router-dom';
import { resetPassword as apiResetPassword } from '../../api';
import { useDispatch } from 'react-redux';
import { AUTH_ERROR_OCCURRED } from '../../constants/actions';

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

const ResetPassword = () => {
  const query = useQuery();
  const token = query.get('token') || '';
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState('');
  const history = useHistory();
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch({ type: AUTH_ERROR_OCCURRED, payload: '' });
    return () => dispatch({ type: AUTH_ERROR_OCCURRED, payload: '' });
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    if (!token) return setMessage('Missing reset token.');
    if (!newPassword || !confirmPassword) return setMessage('Please enter and confirm your new password.');
    if (newPassword.length < 6) return setMessage('Password must be at least 6 characters.');
    if (newPassword !== confirmPassword) return setMessage('Passwords do not match.');

    setLoading(true);
    try {
      await apiResetPassword({ token, newPassword, newPasswordConfirmed: confirmPassword });
      setSuccess(true);
      setMessage('Password reset successful. You may now sign in.');
    } catch (err) {
      const msg = err?.response?.data?.message || 'Unable to reset password.';
      setMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <h2 className="text-2xl font-bold mb-4">Password Reset</h2>
          <p className="text-sm text-green-600 mb-6">{message}</p>
          <button onClick={() => history.push('/auth')} className="px-4 py-2 bg-blue-600 text-white rounded-md">Go to Sign In</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg p-8 max-w-md w-full">
        <h2 className="text-2xl font-bold mb-4">Reset your password</h2>
        <p className="text-sm text-gray-600 mb-4">Enter a new password for your account.</p>
        {message && <div className={`mb-4 text-sm ${message.startsWith('Password reset successful') || message.toLowerCase().includes('sent') ? 'text-green-600' : 'text-red-600'}`}>{message}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password" type="password" className="w-full px-4 py-3 rounded-lg border" />
          <input value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm password" type="password" className="w-full px-4 py-3 rounded-lg border" />
          <div className="flex items-center justify-between">
            <button type="submit" disabled={loading} className="px-4 py-2 bg-indigo-600 text-white rounded-md">{loading ? 'Resetting...' : 'Reset Password'}</button>
            <button type="button" onClick={() => history.push('/auth')} className="text-sm text-gray-600">Back to sign in</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ResetPassword;
