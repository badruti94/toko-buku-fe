import './nav.css'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

function Layout({ children }) {
    const navigate = useNavigate();

    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    const [isOpen, setIsOpen] = useState(false);

    const handleLogout = async () => {
        const refreshToken = localStorage.getItem('refreshToken');

        try {
            if (refreshToken) {
                await api.post('auth/logout', { refreshToken });
            }
        } catch (err) {
            console.warn('Gagal mencabut sesi di server:', err?.response?.data?.message || err?.message);
        } finally {
            localStorage.removeItem('token');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('role');
            navigate('/login');
        }
    };

    return (
        <>
            <nav className="container">
                <ul>
                    <li><h4>Toko Buku</h4></li>
                </ul>
                <button
                    className="mobile-toggle secondary"
                    onClick={() => setIsOpen(!isOpen)}
                    aria-label="Toggle menu"
                    style={{ marginTop: '0.5rem' }}
                >
                    ☰
                </button>
                <ul className={`nav-links ${isOpen ? 'open' : ''}`}>
                    {role !== 'admin' && <li><Link to="/">Home</Link></li>}
                    {(token && role === 'user') && <li><Link to="/collections">Koleksi</Link></li>}
                    {(token && role === 'user') && <li><Link to="/wishlists">Wishlist</Link></li>}
                    {(token && role === 'user') && <li><Link to="/orders">Pesanan</Link></li>}
                    {(token && role === 'admin') && <li><Link to="/categories">Kategori</Link></li>}
                    {(token && role === 'admin') && <li><Link to="/authors">Author</Link></li>}
                    {(token && role === 'admin') && <li><Link to="/books">Book</Link></li>}
                    {!token ? (
                        <li><Link to="/login" role="button">Login</Link></li>
                    ) : (
                        <button onClick={handleLogout}>Logout</button>
                    )}

                </ul>
            </nav>
            <hr />
            <main className='container'>
                {children}
            </main>
        </>
    )
}

export default Layout