import './Home.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../src/api/axios';
import Layout from '../components/Layout';
import Pagination from '../components/Pagination';
import { toast } from '../toast';

function Home() {
  const [books, setBooks] = useState([]);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, limit: 10, totalPages: 1 });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('created_at:desc');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState('');

  const [appliedFilters, setAppliedFilters] = useState({
    search: '',
    sort: 'created_at:desc',
    minPrice: '',
    maxPrice: '',
    categoryId: '',
  });

  const requestSequence = useRef(0);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('categories');
        setCategories(res.data.data || []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Gagal memuat daftar kategori');
      }
    };

    fetchCategories();
  }, []);

  const fetchBooks = useCallback(async () => {
    const sequence = ++requestSequence.current;
    setLoading(true);
    try {
      const params = {
        page,
        limit: 10,
      };

      if (appliedFilters.search) {
        params.search = appliedFilters.search;
        params.searchField = 'title';
      }
      if (appliedFilters.sort) {
        params.sort = appliedFilters.sort;
      }
      if (appliedFilters.minPrice) {
        params.minPrice = Number(appliedFilters.minPrice);
      }
      if (appliedFilters.maxPrice) {
        params.maxPrice = Number(appliedFilters.maxPrice);
      }
      if (appliedFilters.categoryId) {
        params.category_id = appliedFilters.categoryId;
      }

      const res = await api.get('books', { params });

      if (sequence !== requestSequence.current) return;

      setBooks(res.data.data.items || []);
      setMeta(res.data.data.meta || { page: 1, limit: 10, totalPages: 1 });
    } catch (err) {
      if (sequence !== requestSequence.current) return;
      toast.error(err.response?.data?.message || 'Gagal memuat daftar buku');
    } finally {
      if (sequence === requestSequence.current) setLoading(false);
    }
  }, [page, appliedFilters]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedFilters({
      search,
      sort,
      minPrice,
      maxPrice,
      categoryId,
    });
  };

  const handleResetFilter = () => {
    setSearch('');
    setSort('created_at:desc');
    setMinPrice('');
    setMaxPrice('');
    setCategoryId('');
    setPage(1);
    setAppliedFilters({
      search: '',
      sort: 'created_at:desc',
      minPrice: '',
      maxPrice: '',
      categoryId: '',
    });
  };

  return (
    <Layout>
      <h3>Daftar Buku</h3>

      <form onSubmit={handleFilterSubmit} style={{ marginBottom: '2rem' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.5rem',
            alignItems: 'center',
          }}
        >
          <input
            type="text"
            placeholder="Cari buku..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ flex: '2 1 180px', margin: 0 }}
          />

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            style={{ flex: '1.5 1 150px', margin: 0 }}
          >
            <option value="created_at:desc">Rilis Terbaru</option>
            <option value="created_at:asc">Rilis Terlama</option>
            <option value="title:asc">Judul (A-Z)</option>
            <option value="title:desc">Judul (Z-A)</option>
            <option value="price:asc">Harga Terendah</option>
            <option value="price:desc">Harga Tertinggi</option>
          </select>

          <input
            type="number"
            placeholder="Min Rp"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            style={{ flex: '1 1 100px', margin: 0 }}
          />

          <input
            type="number"
            placeholder="Max Rp"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            style={{ flex: '1 1 100px', margin: 0 }}
          />

          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            aria-label="Filter kategori"
            style={{ flex: '1.5 1 150px', margin: 0 }}
          >
            <option value="">Semua Kategori</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            style={{ width: 'auto', padding: '0.5rem 1rem', margin: 0 }}
          >
            Cari
          </button>

          <button
            type="button"
            className="secondary"
            onClick={handleResetFilter}
            style={{ width: 'auto', padding: '0.5rem 1rem', margin: 0 }}
          >
            Reset
          </button>
        </div>
      </form>


      {loading ? (
        <p>Memuat data buku...</p>
      ) : (
        <div className="product-grid">
          {books.length === 0 ? (
            <p style={{ textAlign: 'center', gridColumn: '1 / -1' }}>
              Tidak ada buku yang ditemukan.
            </p>
          ) : (
            books.map((book) => (
              <article
                key={book.id}
                onClick={() => navigate(`/books/${book.id}`)}
              >
                <h6>{book.title}</h6>
                <img
                  src={book.cover_url}
                  alt={book.title}
                />
                <p>Rp {Number(book.price).toLocaleString('id-ID')}</p>
                <small>{book.category}</small>
              </article>
            ))
          )}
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

export default Home;