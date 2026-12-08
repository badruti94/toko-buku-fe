import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../src/api/axios';
import { toast } from '../toast';

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [sending, setSending] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await api.post('auth/register', {
        name,
        email,
        password,
      });

      sessionStorage.setItem('emailAuth', email);
      navigate('/register/verify', { state: { email } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal registrasi');
    } finally {
      setSending(false);
    }
  };

  return (
    <main className='container' style={{ marginTop: '5%' }}>
      <article style={{ maxWidth: '500px', margin: '0 auto' }}>
        <h1>Register</h1>
        <form onSubmit={handleRegister}>
          <fieldset>
            <label>
              Nama
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label>
              Password
              <fieldset role="group" style={{ marginBottom: 0 }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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

          <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem' }}>
            Sudah punya akun? <Link to="/login">Login</Link>
          </p>
          <button type="submit" disabled={sending}>
            {sending ? 'Memproses...' : 'Daftar'}
          </button>
        </form>
      </article>
    </main>
  )
}

export default Register;