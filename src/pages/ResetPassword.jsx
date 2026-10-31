import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../src/api/axios';

function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const email = location.state?.email || '';


  const handleReset = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await api.post('auth/reset-password', {
        email,
        otp,
        new_password: newPassword,
      });
      alert('Password berhasil diperbarui! Silakan login.');
      navigate('/login');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Gagal mereset password');
    }
  };

  return (<main className='container' style={{ marginTop: '5%' }}>
    <article style={{ maxWidth: '500px', margin: '0 auto' }}>
      <h1>Verifikasi OTP Reset Password</h1>
      {errorMsg && (
        <p style={{ color: 'red', textAlign: 'center' }}>
          <small>{errorMsg}</small>
        </p>
      )}
      <form onSubmit={handleReset}>
        <fieldset>
          <label>
            Kode OTP
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
            />
          </label>
          <label>
            Password
            <fieldset role="group" style={{ marginBottom: 0 }}>
              <input
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="secondary outline"
                onClick={() => setShowPassword(!showPassword)}
                style={{ width: 'auto', padding: '0 1rem' }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </fieldset>
          </label>
        </fieldset>
        <button type="submit">Ubah Password</button>
      </form>
    </article>
  </main>)
}

export default ResetPassword;