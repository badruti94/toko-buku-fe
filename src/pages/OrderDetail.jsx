import Layout from '../components/Layout';
import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { baseURL } from '../../src/api/axios';
import { toast } from '../toast';
import { QRCodeSVG } from 'qrcode.react';
import { io } from 'socket.io-client';

function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failedStatus, setFailedStatus] = useState(false);
  const navigate = useNavigate();

  const orderRef = useRef(order);
  const hasToastedStatus = useRef(false);
  useEffect(() => {
    orderRef.current = order;
  }, [order]);

  const fetchOrderDetail = useCallback(async () => {
    try {
      const res = await api.get(`orders/${id}`);
      setOrder(res.data.data);
      return res.data.data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal memuat detail pesanan');
    }
  }, [id]);

  const fetchOrderStatus = useCallback(async () => {
      try {
        const res = await api.get(`orders/${id}/status`);
        setStatusData(res.data.data);
        setFailedStatus(false);
        hasToastedStatus.current = false;
      } catch (err) {
        console.error('Gagal mengambil status order:', err);
        setFailedStatus(true);
        if (!hasToastedStatus.current) {
          hasToastedStatus.current = true;
          toast.error('Status pesanan gagal diperbarui — mencoba lagi otomatis.');
        }
      }
    }, [id]);

  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      await Promise.all([fetchOrderDetail(), fetchOrderStatus()]);
      setLoading(false);
    };

    initData();

    const userId = localStorage.getItem('userId');
    const token = localStorage.getItem('token');
    const socket = io(baseURL, {
      auth: { userId, token },
      autoConnect: true,
    });

    socket.on('order.detail', (data) => {
      console.log('Realtime socket order.detail event:', data);

      fetchOrderStatus();
      
      setTimeout(() => {
    
        const currentOrder = orderRef.current;
        console.log('Current Order:', currentOrder);

        if (currentOrder?.book_id) {
          navigate(`/books/${currentOrder.book_id}`);
        }
      }, 1000);
    });

    return () => {
      socket.disconnect();
    };
  }, [id, fetchOrderDetail, fetchOrderStatus, navigate]);

  if (loading) return <Layout><div>Memuat detail pesanan...</div></Layout>;
  if (!order) return <Layout><div>Pesanan tidak ditemukan.</div></Layout>;

  return (
    <Layout>
      <h3 style={{ textAlign: 'center' }}>Detail Pesanan</h3>
      {failedStatus && (
        <p style={{ color: '#b91c1c', textAlign: 'center' }}>
          Status terakhir gagal diambil dari server; status di bawah mungkin belum terbaru.
        </p>
      )}

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'flex-start',
          gap: '3rem',
          marginTop: '3em',
        }}
      >
        <div style={{ flex: '1 1 350px', maxWidth: '600px' }}>
          <table style={{ width: '100%', margin: 0 }}>
            <tbody>
              <tr>
                <td>Produk</td>
                <td>{order.title}</td>
              </tr>
              <tr>
                <td>Harga</td>
                <td>Rp {order.price?.toLocaleString('id-ID')}</td>
              </tr>
              <tr>
                <td>Total Bayar</td>
                <td>Rp {order.total_payment?.toLocaleString('id-ID')}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div
          style={{
            flex: '1 1 300px',
            maxWidth: '400px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '0.75rem',
          }}
        >
          <h5 style={{ margin: 0 }}>Scan QRIS untuk Pembayaran</h5>

          <p style={{ margin: 0, fontWeight: 'bold' }}>
            Total Harga: Rp {order.total_payment?.toLocaleString('id-ID')}
          </p>

          {(() => {
            if (statusData?.paymentStatus === 'completed') {
              return <StatusPaymentSuccess />;
            }

            return <QrCode order={order} orderId={order.id ?? id} />;
          })()}
        </div>
      </div>
    </Layout>
  );
}

function QrCode({ order, orderId }) {
  const qrWrapperRef = useRef(null);
  const [downloading, setDownloading] = useState(false);

  const handleDownloadPng = () => {
    const svgElement = qrWrapperRef.current?.querySelector('svg');
    if (!svgElement) {
      toast.error('QR belum siap diunduh');
      return;
    }

    setDownloading(true);

    const size = 200;
    const scale = 4;
    const pixelSize = size * scale;
    const fileName = `order-${orderId}.png`;

    try {
      const clone = svgElement.cloneNode(true);
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      clone.setAttribute('width', String(size));
      clone.setAttribute('height', String(size));

      const background = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      background.setAttribute('width', '100%');
      background.setAttribute('height', '100%');
      background.setAttribute('fill', '#ffffff');
      clone.insertBefore(background, clone.firstChild);

      const svgText = new XMLSerializer().serializeToString(clone);
      const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;

      const image = new Image();
      image.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = pixelSize;
          canvas.height = pixelSize;
          const context = canvas.getContext('2d');
          context.fillStyle = '#ffffff';
          context.fillRect(0, 0, pixelSize, pixelSize);
          context.drawImage(image, 0, 0, pixelSize, pixelSize);

          canvas.toBlob((blob) => {
            if (!blob) {
              toast.error('Gagal membuat file PNG');
              setDownloading(false);
              return;
            }

            const objectUrl = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = objectUrl;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);

            setDownloading(false);
          }, 'image/png');
        } catch (err) {
          console.error('Gagal mengubah QR menjadi PNG:', err);
          toast.error('Gagal membuat file PNG');
          setDownloading(false);
        }
      };
      image.onerror = () => {
        toast.error('Gagal memuat gambar QR');
        setDownloading(false);
      };
      image.src = svgDataUrl;
    } catch (err) {
      console.error('Gagal menyiapkan unduhan QR:', err);
      toast.error('Gagal menyiapkan unduhan QR');
      setDownloading(false);
    }
  };

  return (
    <>
      <div ref={qrWrapperRef} style={{ padding: '10px', background: 'white', borderRadius: '8px', display: 'inline-block' }}>
        <QRCodeSVG
          value={order.payment_number}
          size={200}
          marginSize={4}
          style={{ height: 'auto', maxWidth: '100%', width: '100%' }}
        />
      </div>
      <button
        type="button"
        className="secondary"
        onClick={handleDownloadPng}
        disabled={downloading}
        style={{ width: 'auto' }}
      >
        {downloading ? 'Menyiapkan PNG...' : 'Unduh QR (PNG)'}
      </button>
      <small>
        Bayar sebelum {new Date(order.expired_at).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })}
      </small>
    </>
  );
}

function StatusPaymentSuccess() {
  return (
    <div style={{ margin: '0.5em 0' }}>
      <h4 style={{ color: '#2A7C13' }}>Pembayaran berhasil</h4>
    </div>
  );
}

export default OrderDetail;