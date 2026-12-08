import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import { toast } from '../toast';
import Pagination from '../components/Pagination';

function AdminAuthor() {
    const [authors, setAuthors] = useState([]);
    const [page, setPage] = useState(1);
    const [meta, setMeta] = useState({ page: 1, limit: 10, totalPages: 1 });
    const [loading, setLoading] = useState(false);

    const [name, setName] = useState('');
    const [editingId, setEditingId] = useState(null);

    const [submitLoading, setSubmitLoading] = useState(false);

    const fetchAuthors = useCallback(async () => {
        setLoading(true);
        try {
            const params = {
                page,
                limit: 10,
            };
            const res = await api.get('authors', {
                params
            });
            setAuthors(res.data.data.items);
            setMeta(res.data.data.meta || { page: 1, limit: 10, totalPages: 1 });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Gagal memuat daftar author');
        } finally {
            setLoading(false);
        }
    }, [page]);

    useEffect(() => {
        fetchAuthors();
    }, [fetchAuthors]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitLoading(true);

        try {
            const payload = { name };
            if (editingId) {
                await api.put(
                    `authors/${editingId}`,
                    payload,
                );
            } else {
                await api.post(
                    'authors',
                    payload,
                );
            }

            setName('');
            setEditingId(null);
            fetchAuthors();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Gagal menyimpan author');
        } finally {
            setSubmitLoading(false);
        }
    };

    const handleEdit = (author) => {
        setEditingId(author.id);
        setName(author.name);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Yakin ingin menghapus author ini?')) return;
        try {
            await api.delete(`authors/${id}`);
            fetchAuthors();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Gagal menghapus author');
        }
    };

    return (
        <Layout>
            <article style={{ maxWidth: '700px', margin: '0 auto' }}>

                <form onSubmit={handleSubmit} >
                    <h3>{editingId ? 'Edit Author' : 'Tambah Author Baru'}</h3>
                    <div>
                        <label>Nama Author: </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>
                    <button
                        disabled={submitLoading}
                        type="submit">{submitLoading && 'Memproses '}{editingId ? 'Simpan Perubahan' : 'Tambah Author'}</button>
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

            <h3>Daftar Author</h3>
            {loading ? <p>Memuat data buku...</p> : (
                <table style={{ width: '100%' }}>
                    <thead>
                        <tr>
                            <th style={{ width: '80%' }}>Nama Author</th>
                            <th style={{ width: '20%', textAlign: 'center' }}>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {authors.map((prod) => (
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
            )}

             <Pagination
                meta={meta}
                page={page}
                setPage={setPage}
            />
        </Layout>
    );
}

export default AdminAuthor;