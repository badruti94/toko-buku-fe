import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import api from '../../src/api/axios';
import { toast } from '../toast';

function VerifyRegister() {
  const location = useLocation();
  const navigate = useNavigate();
  const [otp, setOtp] = useState('');
  const [sending, setSending] = useState(false);

  const email = location.state?.email || sessionStorage.getItem('emailAuth') || '';

  const handleVerify = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await api.post('auth/register/verify', {
        email,
        otp,
      });
      toast.success('Registrasi berhasil! Silakan login.');
      sessionStorage.removeItem('emailAuth');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verifikasi OTP gagal');
    } finally {
      setSending(false);
    }
  };

  if (!email) {
    return (
      <main className='container' style={{ marginTop: '5%' }}>
        <article style={{ maxWidth: '500px', margin: '0 auto' }}>
          <h1>Verifikasi OTP Registrasi</h1>
          <p style={{ color: 'red' }}>
            Email tujuan tidak ditemukan (halaman mungkin dibuka ulang).
            Silakan ulangi pendaftaran.
          </p>
          <Link to="/register">Kembali ke halaman daftar</Link>
        </article>
      </main>
    );
  }

  return (
    <main className='container' style={{ marginTop: '5%' }}>
      <article style={{ maxWidth: '500px', margin: '0 auto' }}>
        <h1>Verifikasi OTP Registrasi</h1>
        <form onSubmit={handleVerify}>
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
          </fieldset>

          <button type="submit" disabled={sending}>
            {sending ? 'Memproses...' : 'Verifikasi'}
          </button>
        </form>
      </article>
    </main>
  )
}

export default VerifyRegister;