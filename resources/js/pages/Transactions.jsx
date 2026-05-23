import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Search, Eye, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import Alert from '../components/Alert';
import PopupAlert from '../components/PopupAlert';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Transactions() {
    const { api } = useAuth();
    const [transactions, setTransactions] = useState([]);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [alert, setAlert] = useState(null);
    const [alertVisible, setAlertVisible] = useState(false);
    const [confirmTarget, setConfirmTarget] = useState(null);
    const alertTimeout = useRef();
    const alertHideTimeout = useRef();
    const [expanded, setExpanded] = useState(null);
    const [page, setPage] = useState(1);
    const [meta, setMeta] = useState(null);

    useEffect(() => {
        return () => {
            clearTimeout(alertTimeout.current);
            clearTimeout(alertHideTimeout.current);
        };
    }, []);

    useEffect(() => { load(); }, [page, search, statusFilter]);

    const clearAlertTimeouts = () => {
        clearTimeout(alertTimeout.current);
        clearTimeout(alertHideTimeout.current);
    };

    const showAlert = (type, message) => {
        clearAlertTimeouts();
        setAlert({ type, message });
        setAlertVisible(true);
        alertTimeout.current = setTimeout(() => {
            setAlertVisible(false);
            alertHideTimeout.current = setTimeout(() => setAlert(null), 300);
        }, 4000);
    };

    const closeAlert = () => {
        clearAlertTimeouts();
        setAlertVisible(false);
        alertHideTimeout.current = setTimeout(() => setAlert(null), 300);
    };

    const load = async () => {
        const params = { page, per_page: 20 };
        if (search) params.search = search;
        if (statusFilter) params.status = statusFilter;
        const res = await api.get('/transactions', { params });
        setTransactions(res.data.data);
        setMeta(res.data);
    };

    const formatRupiah = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

    const askCancel = (id) => setConfirmTarget({ id, message: 'Batalkan transaksi ini? Stok akan dikembalikan.' });
    const handleCancel = async () => {
        if (!confirmTarget) return;
        try {
            await api.delete(`/transactions/${confirmTarget.id}`);
            showAlert('success', 'Transaksi berhasil dibatalkan');
            load();
        } catch (err) {
            showAlert('error', err.response?.data?.message || 'Gagal membatalkan transaksi');
        } finally {
            setConfirmTarget(null);
        }
    };

    const statusBadge = (status) => {
        const map = { completed: 'bg-green-50 text-green-700', pending: 'bg-amber-50 text-amber-700', cancelled: 'bg-red-50 text-red-700' };
        const labels = { completed: 'Selesai', pending: 'Pending', cancelled: 'Dibatalkan' };
        return <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${map[status] || ''}`}>{labels[status] || status}</span>;
    };

    const paymentBadge = (method) => {
        const map = { cash: 'Tunai', transfer: 'Transfer', qris: 'QRIS' };
        return map[method] || method;
    };

    return (
        <div className="space-y-6">
            <PopupAlert type={alert?.type} message={alert?.message} visible={alertVisible} onClose={closeAlert} />
            <ConfirmDialog
                open={!!confirmTarget}
                title="Batalkan Transaksi"
                message={confirmTarget?.message}
                confirmText="Batalkan"
                cancelText="Batal"
                variant="warning"
                onConfirm={handleCancel}
                onCancel={() => setConfirmTarget(null)}
            />
            <h1 className="text-2xl font-bold text-gray-800">Riwayat Transaksi</h1>

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            value={search}
                            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                            placeholder="Cari invoice..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                        className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                    >
                        <option value="">Semua Status</option>
                        <option value="completed">Selesai</option>
                        <option value="pending">Pending</option>
                        <option value="cancelled">Dibatalkan</option>
                    </select>
                </div>

                <div className="space-y-3">
                    {transactions.map((trx) => (
                        <div key={trx.id} className="bg-white rounded-xl border border-gray-200 shadow-sm">
                            <div
                                className="p-4 flex flex-col sm:flex-row sm:items-center gap-3 cursor-pointer"
                                onClick={() => setExpanded(expanded === trx.id ? null : trx.id)}
                            >
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <p className="font-semibold text-gray-800">{trx.invoice_number}</p>
                                        {statusBadge(trx.status)}
                                    </div>
                                    <p className="text-sm text-gray-500">
                                        {new Date(trx.created_at).toLocaleDateString('id-ID', { dateStyle: 'long' })} - {trx.user?.name}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-gray-800">{formatRupiah(trx.total_amount)}</p>
                                    <p className="text-xs text-gray-400">{paymentBadge(trx.payment_method)}</p>
                                </div>
                                <div className="flex items-center gap-1">
                                    {expanded === trx.id ? (
                                        <ChevronUp className="h-5 w-5 text-gray-400" />
                                    ) : (
                                        <ChevronDown className="h-5 w-5 text-gray-400" />
                                    )}
                                </div>
                            </div>
                            {expanded === trx.id && (
                                <div className="px-4 pb-4 border-t border-gray-100">
                                    <div className="pt-3 space-y-2">
                                        {trx.details?.map((detail) => (
                                            <div key={detail.id} className="flex justify-between text-sm">
                                                <span className="text-gray-600">{detail.product?.name} x{detail.quantity}</span>
                                                <span className="font-medium">{formatRupiah(detail.subtotal)}</span>
                                            </div>
                                        ))}
                                        <div className="border-t border-gray-100 pt-2 flex justify-between font-semibold">
                                            <span>Total</span>
                                            <span>{formatRupiah(trx.total_amount)}</span>
                                        </div>
                                        <div className="flex justify-between text-sm text-gray-500">
                                            <span>Bayar ({paymentBadge(trx.payment_method)})</span>
                                            <span>{formatRupiah(trx.payment_amount)}</span>
                                        </div>
                                        {trx.customer && <p className="text-xs text-gray-400">Pelanggan: {trx.customer.name}</p>}
                                        <button
                                            onClick={() => askCancel(trx.id)}
                                            className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-medium mt-2"
                                        >
                                            <Trash2 className="h-3 w-3" /> Batalkan Transaksi
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {meta && (
                <div className="flex justify-center gap-2">
                    <button
                        disabled={page <= 1}
                        onClick={() => setPage(page - 1)}
                        className="px-4 py-2 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50"
                    >
                        Sebelumnya
                    </button>
                    <span className="px-4 py-2 text-sm text-gray-500">Halaman {meta.current_page} dari {meta.last_page}</span>
                    <button
                        disabled={page >= meta.last_page}
                        onClick={() => setPage(page + 1)}
                        className="px-4 py-2 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50"
                    >
                        Selanjutnya
                    </button>
                </div>
            )}
        </div>
    );
}
