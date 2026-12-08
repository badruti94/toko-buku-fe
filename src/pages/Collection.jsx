import './Home.css'
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../src/api/axios';
import Layout from '../components/Layout';
import Pagination from '../components/Pagination';
import { toast } from '../toast';


function Collection() {
  const [books, setBooks] = useState([]);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, limit: 10, totalPages: 1 });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 10,
      };
      const res = await api.get('orders/bought-book', {
        params,
      });

      setBooks(res.data.data.items || []);
      setMeta(res.data.data.meta || { page: 1, limit: 10, totalPages: 1 });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal memuat daftar koleksi');
    } finally {
      setLoading(false);
    }
  }, [page])
  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  return (
    <Layout>
      <h3>Daftar Buku</h3>
      <br />


      {loading ? <p>Memuat data buku...</p> : books.length === 0 ? (
        <p>Koleksi masih kosong. Buku yang sudah dibeli akan muncul di sini.</p>
      ) : (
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

export default Collection