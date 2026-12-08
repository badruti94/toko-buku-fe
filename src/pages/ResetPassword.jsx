import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import api from '../../src/api/axios';
import { toast } from '../toast';

function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [sending, setSending] = useState(false);
  
  const email = location.state?.email || sessionStorage.getItem('emailAuth') || '';


  const handleReset = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await api.post('auth/reset-password', {
        email,
        otp,
        new_password: newPassword,
      });
      toast.success('Password berhasil diperbarui! Silakan login.');
      sessionStorage.removeItem('emailAuth');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal mereset password');
    } finally {
      setSending(false);
    }
  };

  if (!email) {
    return (
      <main className='container' style={{ marginTop: '5%' }}>
        <article style={{ maxWidth: '500px', margin: '0 auto' }}>
          <h1>Verifikasi OTP Reset Password</h1>
          <p style={{ color: 'red' }}>
            Email tujuan tidak ditemukan (halaman mungkin dibuka ulang).
            Silakan minta kode reset lagi.
          </p>
          <Link to="/forget-password">Kembali ke lupa password</Link>
        </article>
      </main>
    );
  }

  return (<main className='container' style={{ marginTop: '5%' }}>
    <article style={{ maxWidth: '500px', margin: '0 auto' }}>
      <h1>Verifikasi OTP Reset Password</h1>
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
        <button type="submit" disabled={sending}>
          {sending ? 'Memproses...' : 'Ubah Password'}
        </button>
      </form>
    </article>
  </main>)
}

export default ResetPassword;