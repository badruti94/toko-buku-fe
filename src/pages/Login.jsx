import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../src/api/axios';
import { toast } from '../toast';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await api.post('auth/login', {
        email,
        password,
      });

      const { id, token, refreshToken, role } = res.data.data;
      localStorage.setItem('token', token);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('role', role);
      localStorage.setItem('userId', id)

      if(role === 'admin'){
        navigate('/categories')
      }else{
        navigate('/');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal login, periksa kembali email & password');
    } finally {
      setSending(false);
    }
  };

  return (
    <main className='container' style={{ marginTop: '5%' }}>
      <article style={{ maxWidth: '500px', margin: '0 auto' }}>
        <h1>Login</h1>
        <form onSubmit={handleLogin}>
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
            Belum punya akun? Register di <Link to="/register">sini</Link> <br />
            <Link to="/forget-password">Lupa Password?</Link>
          </p>
          <button type="submit" disabled={sending}>
            {sending ? 'Memproses...' : 'Login'}
          </button>
        </form>
      </article>
    </main>
  )
}

export default Login;