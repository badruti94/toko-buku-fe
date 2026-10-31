import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../src/api/axios';

function VerifyRegister() {
  const location = useLocation();
  const navigate = useNavigate();
  const [otp, setOtp] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const email = location.state?.email || '';

  const handleVerify = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await api.post('auth/register/verify', {
        email,
        otp,
      });
      alert('Registrasi berhasil! Silakan login.');
      navigate('/login');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Verifikasi OTP gagal');
    }
  };

  return (
    <main className='container' style={{ marginTop: '5%' }}>
      <article style={{ maxWidth: '500px', margin: '0 auto' }}>
        <h1>Verifikasi OTP Registrasi</h1>
        {errorMsg && (
          <p style={{ color: 'red', textAlign: 'center' }}>
            <small>{errorMsg}</small>
          </p>
        )}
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

          <button type="submit">Verifikasi</button>
        </form>
      </article>
    </main>
  )
}

export default VerifyRegister;