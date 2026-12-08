import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../src/api/axios';
import { toast } from '../toast';

function ForgetPassword() {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();

  const handleForget = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await api.post('auth/forget-password', { email });
      sessionStorage.setItem('emailAuth', email);
      navigate('/reset-password', { state: { email } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal mengirim OTP lupa password');
    } finally {
      setSending(false);
    }
  };


  return (<main className='container' style={{ marginTop: '5%' }}>
    <article style={{ maxWidth: '500px', margin: '0 auto' }}>
      <h1>Reset Password</h1>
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
        <button type="submit" disabled={sending}>
          {sending ? 'Memproses...' : 'Kirim OTP'}
        </button>
      </form>
    </article>
  </main>)
}

export default ForgetPassword;