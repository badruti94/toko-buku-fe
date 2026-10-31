import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Pagination from '../components/Pagination';

function AdminBook() {
  const [books, setBooks] = useState([]);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, limit: 10, totalPages: 1 });
  const [loading, setLoading] = useState(false);

  const [searchTitle, setSearchTitle] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');

  const [categories, setCategories] = useState([]);
  const [authors, setAuthors] = useState([]);

  const [categorySearch, setCategorySearch] = useState('');
  const [authorSearch, setAuthorSearch] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [bookPage, setBookPage] = useState('');
  const [year, setYear] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [authorId, setAuthorId] = useState('');
  const [categoryId, setCategoryId] = useState('');

  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);

  const [submitLoading, setSubmitLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const [categoryRes, authorRes] = await Promise.all([
          api.get('categories'),
          api.get('authors/get-all'),
        ]);
        setCategories(categoryRes.data.data || []);
        setAuthors(authorRes.data.data || []);
      } catch (err) {
        console.error('Gagal memuat kategori atau author:', err);
      }
    };
    fetchDropdownData();
  }, []);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const params = {
        page,
        limit: 10,
      };

      if (appliedSearch) {
        params.search = appliedSearch;
        params.searchField = 'title';
      }

      const res = await api.get('books', { params });
      setBooks(res.data.data.items || []);
      setMeta(res.data.data.meta || { page: 1, limit: 10, totalPages: 1 });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Gagal memuat daftar buku');
    } finally {
      setLoading(false);
    }
  }, [page, appliedSearch]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    if (type === 'cover') setUploadingCover(true);
    if (type === 'file') setUploadingFile(true);

    try {
      const res = await api.post('/file/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const uploadedUrl = res.data.data;

      if (type === 'cover') setCoverUrl(uploadedUrl);
      if (type === 'file') setFileUrl(uploadedUrl);
    } catch (err) {
      alert(err.response?.data?.message || `Gagal mengunggah file ${type}`);
    } finally {
      if (type === 'cover') setUploadingCover(false);
      if (type === 'file') setUploadingFile(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setPrice('');
    setBookPage('');
    setYear('');
    setCoverUrl('');
    setFileUrl('');
    setAuthorId('');
    setCategoryId('');
    setCategorySearch('');
    setAuthorSearch('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!coverUrl || !fileUrl) {
      alert('Harap tunggu atau unggah file cover dan file buku terlebih dahulu.');
      return;
    }

    setSubmitLoading(true);
    setErrorMsg('');

    try {
      const payload = {
        title,
        description,
        price: Number(price),
        page: Number(bookPage),
        year: Number(year),
        cover_url: coverUrl,
        file_url: fileUrl,
        author_id: authorId,
        category_id: categoryId,
      };

      if (editingId) {
        await api.put(`books/${editingId}`, payload);
      } else {
        await api.post('books', payload);
      }

      resetForm();
      fetchBooks();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Gagal menyimpan buku');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleEdit = async (book) => {
    setEditingId(book.id);
    setErrorMsg('');
    try {
      const res = await api.get(`books/${book.id}/edit`);
      const data = res.data.data;

      setTitle(data.title || '');
      setDescription(data.description || '');
      setPrice(data.price || '');
      setBookPage(data.page || '');
      setYear(data.year || '');
      setCoverUrl(data.cover_url || '');
      setFileUrl(data.file_url || '');
      setAuthorId(data.author_id || '');
      setCategoryId(data.category_id || '');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Gagal mengambil detail buku');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus buku ini?')) return;
    try {
      await api.delete(`books/${id}`);
      fetchBooks();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus buku');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(searchTitle);
  };

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(categorySearch.toLowerCase())
  );

  const filteredAuthors = authors.filter((author) =>
    author.name.toLowerCase().includes(authorSearch.toLowerCase())
  );

  return (
    <Layout>
      <article style={{ maxWidth: '800px', margin: '0 auto' }}>
        {errorMsg && <p style={{ color: 'red' }}>{errorMsg}</p>}

        <form onSubmit={handleSubmit}>
          <h3>{editingId ? 'Edit Buku' : 'Tambah Buku Baru'}</h3>

          <div>
            <label>Judul Buku</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div>
            <label>Deskripsi</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="grid" style={{ gap: '1rem' }}>
            <div>
              <label>Harga (Rp)</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>

            <div>
              <label>Jumlah Halaman</label>
              <input
                type="number"
                value={bookPage}
                onChange={(e) => setBookPage(e.target.value)}
                required
              />
            </div>

            <div>
              <label>Tahun Terbit</label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                required
              />
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label>Kategori</label>
            <input
              type="text"
              placeholder="Ketik untuk mencari kategori..."
              value={categorySearch}
              onChange={(e) => setCategorySearch(e.target.value)}
              style={{ marginBottom: '0.25rem' }}
            />
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
            >
              <option value="">-- Pilih Kategori --</option>
              {filteredCategories.map((category) => (
                <option 
                key={category.id} 
                value={category.id}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label>Penulis (Author)</label>
            <input
              type="text"
              placeholder="Ketik untuk mencari author..."
              value={authorSearch}
              onChange={(e) => setAuthorSearch(e.target.value)}
              style={{ marginBottom: '0.25rem' }}
            />
            <select
              value={authorId}
              onChange={(e) => setAuthorId(e.target.value)}
              required
            >
              <option value="">-- Pilih Author --</option>
              {filteredAuthors.map((author) => (
                <option key={author.id} value={author.id}>
                  {author.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid" style={{ gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label>Cover Image (File)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, 'cover')}
                required={!editingId && !coverUrl}
              />
              {uploadingCover && <small>Mengunggah gambar cover...</small>}
              {coverUrl && (
                <small style={{ color: 'green', display: 'block' }}>
                  Cover terunggah!
                </small>
              )}
            </div>

            <div>
              <label>File Buku (File)</label>
              <input
                type="file"
                onChange={(e) => handleFileUpload(e, 'file')}
                required={!editingId && !fileUrl}
              />
              {uploadingFile && <small>Mengunggah file buku...</small>}
              {fileUrl && (
                <small style={{ color: 'green', display: 'block' }}>
                  File terunggah!
                </small>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              disabled={submitLoading || uploadingCover || uploadingFile}
              type="submit"
              style={{ flex: 1 }}
            >
              {submitLoading && 'Memproses '}
              {editingId ? 'Simpan Perubahan' : 'Tambah Buku'}
            </button>
            {editingId && (
              <button
                disabled={submitLoading}
                type="button"
                className="secondary"
                onClick={resetForm}
                style={{ flex: 1 }}
              >
                Batal
              </button>
            )}
          </div>
        </form>
      </article>

      <hr style={{ margin: '2rem 0' }} />

      <h3>Daftar Buku</h3>

      <form onSubmit={handleSearchSubmit} style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Cari berdasarkan judul buku..."
            value={searchTitle}
            onChange={(e) => setSearchTitle(e.target.value)}
            style={{ margin: 0, flex: 1 }}
          />
          <button type="submit" style={{ width: 'auto', margin: 0, padding: '0.5rem 1.5rem' }}>
            Cari
          </button>
        </div>
      </form>

      {loading ? (
        <p>Memuat data buku...</p>
      ) : (
        <table style={{ width: '100%' }}>
          <thead>
            <tr>
              <th style={{ width: '35%' }}>Judul</th>
              <th style={{ width: '10%' }}>Harga</th>
              <th style={{ width: '25%' }}>Kategori</th>
              <th style={{ width: '20%' }}>Author</th>
              <th style={{ width: '10%', textAlign: 'center' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {books.length === 0 ? (
              <tr>
                <td colSpan="2" style={{ textAlign: 'center' }}>
                  Tidak ada buku yang ditemukan.
                </td>
              </tr>
            ) : (
              books.map((book) => (
                <tr key={book.id}>
                  <td>{book.title}</td>
                  <td>{book.price}</td>
                  <td>{book.category}</td>
                  <td>{book.author}</td>
                  <td>
                    <div
                      style={{
                        display: 'flex',
                        justify: 'center',
                        gap: '8px',
                      }}
                    >
                      <button
                        onClick={() => handleEdit(book)}
                        style={{
                          width: 'auto',
                          margin: 0,
                          padding: '0.4rem 0.8rem',
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(book.id)}
                        className="secondary"
                        style={{
                          width: 'auto',
                          margin: 0,
                          padding: '0.4rem 0.8rem',
                        }}
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}

      <Pagination
        meta={meta}
        page={page}
        setPage={setPage}
      />
    </Layout>
  );
}

export default AdminBook;