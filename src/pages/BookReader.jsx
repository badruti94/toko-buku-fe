import Layout from '../components/Layout';
import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../src/api/axios';
import { ReactReader } from 'react-reader'

function BookReader() {
    const { id } = useParams();
    const [location, setLocation] = useState(0)
    const [bookUrl, setBookUrl] = useState(null);
    const [bookTitle, setBookTitle] = useState('');
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState('');

    const fetchBookUrl = useCallback(async () => {
        try {
            const res = await api.get(`books/${id}/file-url`);
            setBookUrl(res.data.data);
        } catch (error) {
            setErrorMsg(error.response?.data?.message || 'Gagal memuat buku');
        }
    }, [id])

    const fetchBookTitle = useCallback(async () => {
        try {
            const res = await api.get(`books/${id}`);
            setBookTitle(res.data?.data?.title || '');
        } catch {
            setBookTitle('');
        }
    }, [id])

    useEffect(() => {
        const initData = async () => {
            setLoading(true);
            await Promise.all([fetchBookUrl(), fetchBookTitle()]);
            setLoading(false);
        };

        initData();
    }, [id, fetchBookUrl, fetchBookTitle])


    if (loading) return <Layout><div>Memuat detail buku...</div></Layout>;
    if (errorMsg) return <Layout><div style={{ color: 'red' }}>{errorMsg}</div></Layout>;
    if (!bookUrl) return <Layout><div>Buku tidak ditemukan.</div></Layout>;
    return (
        <Layout>
            <div style={{ margin: '0 auto', padding: '1rem' }}>
                <h3 style={{ textAlign: 'center' }}>{bookTitle || 'Membaca Buku'}</h3>
                <div style={{ height: '100vh' }}>
                    <ReactReader
                        url={bookUrl}
                        location={location}
                        locationChanged={(epubcfi) => setLocation(epubcfi)}
                    />
                </div>
            </div>
        </Layout>
    )
}

export default BookReader