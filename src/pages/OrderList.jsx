import Layout from '../components/Layout';
import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../src/api/axios';
import Pagination from '../components/Pagination';
import { toast } from '../toast';

function OrderList() {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ page: 1, limit: 10, totalPages: 1 });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchOrders = useCallback(
    async (signal) => {
      setLoading(true);
      try {
        const params = {
          page,
          limit: 10,
        };
        const res = await api.get('orders', { params, signal });

        if (signal?.aborted) return;
        setOrders(res.data.data.items || []);
        setMeta(res.data.data.meta || { page: 1, limit: 10, totalPages: 1 });
      } catch (err) {
        if (err.code === 'ERR_CANCELED' || err.name === 'CanceledError') return;
        toast.error(err.response?.data?.message || 'Gagal memuat daftar pesanan');
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [page],
  );

  useEffect(() => {
    const abortController = new AbortController();
    fetchOrders(abortController.signal);
    return () => abortController.abort();
  }, [fetchOrders]);

  return (
    <Layout>
      <h3>Riwayat Pesanan</h3>

      <br />


      {loading ? <p>Memuat data pesanan...</p> : (
        <div>
          {orders.length === 0 ?
            (<p style={{ textAlign: 'center' }}>Tidak ada pesanan ditemukan</p>)
            :
            orders.map((order) => (
              <article
                key={order.id}
                onClick={() => navigate(`/orders/${order.id}`)}
                style={{ cursor: 'pointer' }}
              >
                <p style={{ fontWeight: 'bold' }}>{order.title}</p>
                <small>Status Pembayaran: {order.payment_status}</small>
                <p style={{ textAlign: 'right' }} >Rp {order.total_payment?.toLocaleString('id-ID')}</p>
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

export default OrderList;