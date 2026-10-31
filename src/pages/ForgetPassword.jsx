import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../src/api/axios';

function ForgetPassword() {
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  const handleForget = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await api.post('auth/forget-password', { email });
      navigate('/reset-password', { state: { email } });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Gagal mengirim OTP lupa password');
    }
  };


  return (<main className='container' style={{ marginTop: '5%' }}>
    <article style={{ maxWidth: '500px', margin: '0 auto' }}>
      <h1>Reset Password</h1>
      {errorMsg && (
        <p style={{ color: 'red', textAlign: 'center' }}>
          <small>{errorMsg}</small>
        </p>
      )}
      <form onSubmit={handleForget}>
        <fieldset>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
        </fieldset>

        <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem' }}>
          <Link to="/login">Kembali ke Login</Link>
        </p>
        <button type="submit">Kirim OTP</button>
      </form>
    </article>
  </main>)
}

export default ForgetPassword;