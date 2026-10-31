import './Pagination.css';

function Pagination({ meta, page, setPage }) {
    return (
        <div className='pagination'>
            <button
                disabled={page <= 1}
                onClick={() => setPage((prev) => prev - 1)}
                style={{ width: 'auto', margin: 0 }}
            >
                Sebelumnya
            </button>

            <span style={{ margin: '0 0.5rem', whiteSpace: 'nowrap', textAlign: 'center' }}>
                Halaman {meta.page} dari {meta.totalPages || 1}
            </span>

            <button
                disabled={page >= meta.totalPages}
                onClick={() => setPage((prev) => prev + 1)}
                style={{ width: 'auto', margin: 0 }}
            >
                Selanjutnya
            </button>
        </div>
    )
}

export default Pagination