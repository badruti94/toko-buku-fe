import Layout from '../components/Layout';
import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../src/api/axios';

function BookDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [book, setBook] = useState(null);
    const [isBought, setIsBought] = useState(false);
    const [isWishlist, setIsWishlist] = useState(false);
    const [loading, setLoading] = useState(true);
    const [orderLoading, setOrderLoading] = useState(false);
    const [wishlistLoading, setWishlistLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const token = localStorage.getItem('token');

    const fetchBookDetail = useCallback(async () => {
        try {
            const res = await api.get(`books/${id}`);
            setBook(res.data.data);
        } catch (err) {
            setErrorMsg(err.response?.data?.message || 'Gagal memuat detail buku');
        }
    }, [id]);

    const checkIsBought = useCallback(async () => {
        if (!token) return;
        try {
            const res = await api.get(`books/${id}/is-bought`);
            setIsBought(res.data.data);
        } catch (err) {
            console.error('Gagal mengecek status pembelian buku:', err);
        }
    }, [id, token]);

    const checkIsWishlist = useCallback(async () => {
        if (!token) return;
        try {
            const res = await api.get(`wishlists/is-wishlist/${id}`);
            setIsWishlist(res.data.data);
        } catch (err) {
            console.error('Gagal mengecek status wishlist:', err);
        }
    }, [id, token]);

    useEffect(() => {
        const initData = async () => {
            setLoading(true);
            await Promise.all([fetchBookDetail(), checkIsBought(), checkIsWishlist()]);
            setLoading(false);
        };

        initData();
    }, [id, fetchBookDetail, checkIsBought, checkIsWishlist]);

    const handleBuyOrRead = async () => {
        if (!token) {
            navigate('/login');
            return;
        }

        if (isBought) {
            navigate(`/books/${id}/read`);
            return;
        }

        setOrderLoading(true);
        setErrorMsg('');
        try {
            const payload = {
                amount: book.price,
                book_id: id,
            };

            const res = await api.post('orders', payload);
            const orderId = res.data.data.orderId;

            navigate(`/orders/${orderId}`);
        } catch (err) {
            setErrorMsg(err.response?.data?.message || 'Gagal membuat pesanan');
        } finally {
            setOrderLoading(false);
        }
    };

    const handleToggleWishlist = async () => {
        if (!token) return;

        setWishlistLoading(true);
        try {
            if (isWishlist) {
                await api.delete(`wishlists/${id}`);
                setIsWishlist(false);
            } else {
                await api.post('wishlists', { book_id: id });
                setIsWishlist(true);
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Gagal memproses wishlist');
        } finally {
            setWishlistLoading(false);
        }
    };

    if (loading) return <Layout><div>Memuat detail buku...</div></Layout>;
    if (errorMsg) return <Layout><div style={{ color: 'red' }}>{errorMsg}</div></Layout>;
    if (!book) return <Layout><div>Buku tidak ditemukan.</div></Layout>;

    return (
        <Layout>
            <div style={{ margin: '0 auto', padding: '1rem' }}>
                <h3 style={{ textAlign: 'center' }}>{book.title}</h3>
                <div className="grid" style={{ alignItems: 'start', gap: '2rem' }}>
                    <div>
                        <table style={{ width: '100%', margin: 0 }}>
                            <tbody>
                                <tr>
                                    <td>Kategori</td>
                                    <td>{book.category}</td>
                                </tr>
                                <tr>
                                    <td>Author</td>
                                    <td>{book.author}</td>
                                </tr>
                                <tr>
                                    <td>Price</td>
                                    <td>Rp {Number(book.price).toLocaleString('id-ID')}</td>
                                </tr>
                                <tr>
                                    <td>Page</td>
                                    <td>{book.page}</td>
                                </tr>
                                <tr>
                                    <td>Year</td>
                                    <td>{book.year}</td>
                                </tr>
                            </tbody>
                        </table>

                        {token && (
                            <div style={{ marginTop: '1rem' }}>
                                <button
                                    onClick={handleToggleWishlist}
                                    disabled={wishlistLoading}
                                    className={isWishlist ? 'secondary' : 'contrast'}
                                    style={{ width: '100%' }}
                                >
                                    {wishlistLoading
                                        ? 'Memproses...'
                                        : isWishlist
                                        ? 'Delete from Wishlist'
                                        : 'Add to Wishlist'}
                                </button>
                            </div>
                        )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                        <img
                            alt={book.title}
                            src={book.cover_url}
                            style={{ maxHeight: '280px', objectFit: 'contain', borderRadius: '8px', marginBottom: '1rem' }}
                        />
                        <button
                            onClick={handleBuyOrRead}
                            disabled={orderLoading}
                            style={{ width: 'auto', minWidth: '150px' }}
                            className={isBought ? 'secondary' : ''}
                        >
                            {orderLoading ? 'Memproses...' : isBought ? 'Baca' : 'Beli'}
                        </button>
                    </div>

                </div>

                <div style={{ marginTop: '2rem' }}>
                    <p>{book.description}</p>
                </div>
            </div>
        </Layout>
    );
}

export default BookDetail;