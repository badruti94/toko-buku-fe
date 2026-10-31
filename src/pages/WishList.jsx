import './Home.css'
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../src/api/axios';
import Layout from '../components/Layout';
import Pagination from '../components/Pagination';


function WishList() {
    const [books, setBooks] = useState([]);
    const [page, setPage] = useState(1);
    const [meta, setMeta] = useState({ page: 1, limit: 10, totalPages: 1 });
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const navigate = useNavigate();

    const fetchBooks = useCallback(async () => {
        setLoading(true);
        setErrorMsg('');
        try {
            const params = {
                page,
                limit: 10,
            };
            const res = await api.get('wishlists', {
                params,
            });

            setBooks(res.data.data.items || []);
            setMeta(res.data.data.meta || { page: 1, limit: 10, totalPages: 1 });
        } catch (err) {
            setErrorMsg(err.response?.data?.message || 'Gagal memuat daftar wishlist');
        } finally {
            setLoading(false);
        }
    }, [page])
    useEffect(() => {
        fetchBooks();
    }, [fetchBooks]);

    return (
        <Layout>
            <h3>Daftar Wishlist</h3>
            <br />
            {errorMsg && <p style={{ color: 'red' }}>{errorMsg}</p>}


            {loading ? <p>Memuat data buku...</p> : (
                <div className='product-grid'>
                    {books.map((book) => (
                        <article
                            key={book.id}
                            onClick={() => navigate(`/books/${book.id}`)}
                        >
                            <h6>{book.title}</h6>
                            <img src={book.cover_url} alt={book.title} />
                            <p>Rp {Number(book.price).toLocaleString('id-ID')}</p>
                            <small>{book.category}</small>
                        </article>
                    ))}
                </div>
            )}

            <Pagination
                meta={meta}
                page={page}
                setPage={setPage}
            />
        </Layout>
    );
}

export default WishList