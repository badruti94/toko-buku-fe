import { useEffect, useState } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';

function AdminCategory() {
  const [categories, setCategories] = useState([]);

  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState(null);

  const [submitLoading, setSubmitLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchCategories = async () => {
    try {
      const res = await api.get('categories');
      setCategories(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    setErrorMsg('');

    try {
      const payload = { name};
      if (editingId) {
        await api.put(
          `categories/${editingId}`,
          payload,
        );
      } else {
        await api.post(
          'categories',
          payload,
        );
      }

      setName('');
      setEditingId(null);
      fetchCategories();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Gagal menyimpan kategori');
    }finally{
      setSubmitLoading(false);
    }
  };

  const handleEdit = (category) => {
    setEditingId(category.id);
    setName(category.name);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus kategori ini?')) return;
    try {
      await api.delete(`categories/${id}`);
      fetchCategories();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus kategori');
    }
  };

  return (
    <Layout>
      <article style={{ maxWidth: '700px', margin: '0 auto' }}>
        {errorMsg && <p style={{ color: 'red' }}>{errorMsg}</p>}

        <form onSubmit={handleSubmit} >
          <h3>{editingId ? 'Edit Kategori' : 'Tambah Kategori Baru'}</h3>
          <div>
            <label>Nama Kategori: </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <button 
          disabled={submitLoading}
          type="submit">{submitLoading && 'Memproses '}{editingId ? 'Simpan Perubahan' : 'Tambah Kategori'}</button>
          {editingId && (
            <button 
            disabled={submitLoading}
            type="button" onClick={() => { setEditingId(null); setName(''); }}>
              Batal
            </button>
          )}
        </form>
      </article>

      <hr />

      <h3>Daftar Kategori</h3>
      <table style={{ width: '100%' }}>
        <thead>
          <tr>
            <th style={{ width: '80%' }}>Nama Kategori</th>
            <th style={{ width: '20%', textAlign: 'center' }}>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((prod) => (
            <tr key={prod.id}>
              <td>{prod.name}</td>
              <td>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                  <button
                    onClick={() => handleEdit(prod)}
                    style={{ width: 'auto', margin: 0, padding: '0.4rem 0.8rem' }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(prod.id)}
                    className="secondary"
                    style={{ width: 'auto', margin: 0, padding: '0.4rem 0.8rem' }}
                  >
                    Hapus
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Layout>
  );
}

export default AdminCategory;