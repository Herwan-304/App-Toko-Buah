import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Plus, Edit2, Trash2, Search, Phone, Mail, MapPin } from 'lucide-react';
import Alert from '../components/Alert';
import PopupAlert from '../components/PopupAlert';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Customers() {
    const { api, hasRole } = useAuth();
    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({ name: '', email: '', phone: '', address: '' });
    const [alert, setAlert] = useState(null);
    const [alertVisible, setAlertVisible] = useState(false);
    const [confirmTarget, setConfirmTarget] = useState(null);
    const alertTimeout = useRef();
    const alertHideTimeout = useRef();
    const [page, setPage] = useState(1);
    const [meta, setMeta] = useState(null);

    useEffect(() => {
        return () => {
            clearTimeout(alertTimeout.current);
            clearTimeout(alertHideTimeout.current);
        };
    }, []);

    useEffect(() => { load(); }, [page, search]);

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
        const res = await api.get('/customers', { params });
        setCustomers(res.data.data);
        setMeta(res.data);
    };

    const askDelete = (id) => setConfirmTarget({ id, message: 'Yakin ingin menghapus pelanggan ini?' });
    const handleDelete = async () => {
        if (!confirmTarget) return;
        try {
            await api.delete(`/customers/${confirmTarget.id}`);
            showAlert('success', 'Pelanggan berhasil dihapus');
            load();
        } catch (err) {
            showAlert('error', err.response?.data?.message || 'Gagal menghapus');
        } finally {
            setConfirmTarget(null);
        }
    };

    const openCreate = () => { setEditing(null); setForm({ name: '', email: '', phone: '', address: '' }); setShowModal(true); };
    const openEdit = (c) => { setEditing(c); setForm({ name: c.name, email: c.email || '', phone: c.phone || '', address: c.address || '' }); setShowModal(true); };

    const save = async () => {
        try {
            if (editing) {
                await api.put(`/customers/${editing.id}`, form);
                showAlert('success', 'Pelanggan berhasil diperbarui');
            } else {
                await api.post('/customers', form);
                showAlert('success', 'Pelanggan berhasil ditambahkan');
            }
            load();
            setTimeout(() => setShowModal(false), 600);
        } catch (err) {
            showAlert('error', err.response?.data?.message || 'Gagal menyimpan pelanggan');
        }
    };

    const remove = async (id) => askDelete(id);

    return (
        <div className="space-y-6">
            <PopupAlert type={alert?.type} message={alert?.message} visible={alertVisible} onClose={closeAlert} />
            <ConfirmDialog
                open={!!confirmTarget}
                title="Hapus Pelanggan"
                message={confirmTarget?.message}
                confirmText="Hapus"
                cancelText="Batal"
                variant="danger"
                onConfirm={handleDelete}
                onCancel={() => setConfirmTarget(null)}
            />
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-3">
                    <h1 className="text-2xl font-bold text-gray-800">Pelanggan</h1>
                </div>
                {hasRole('admin', 'owner') && (
                    <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium">
                        <Plus className="h-4 w-4" /> Tambah Pelanggan
                    </button>
                )}
            </div>

            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Cari pelanggan..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {customers.map((c) => (
                    <div key={c.id} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                            <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 font-semibold">
                                {c.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium">{c.transactions_count} transaksi</span>
                        </div>
                        <h3 className="font-semibold text-gray-800">{c.name}</h3>
                        {c.email && <p className="text-xs text-gray-500 mt-1 flex items-center gap-1"><Mail className="h-3 w-3" /> {c.email}</p>}
                        {c.phone && <p className="text-xs text-gray-500 flex items-center gap-1"><Phone className="h-3 w-3" /> {c.phone}</p>}
                        {c.address && <p className="text-xs text-gray-500 flex items-center gap-1 mt-1"><MapPin className="h-3 w-3" /> {c.address}</p>}
                        <p className="text-xs text-amber-600 font-medium mt-2">{c.points} poin</p>
                        {hasRole('admin', 'owner') && (
                            <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                                <button onClick={() => openEdit(c)} className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium"><Edit2 className="h-3 w-3" /> Edit</button>
                                <button onClick={() => askDelete(c.id)} className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-medium"><Trash2 className="h-3 w-3" /> Hapus</button>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {meta && (
                <div className="flex justify-center gap-2">
                    <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-4 py-2 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50">Sebelumnya</button>
                    <span className="px-4 py-2 text-sm text-gray-500">Halaman {meta.current_page} dari {meta.last_page}</span>
                    <button disabled={page >= meta.last_page} onClick={() => setPage(page + 1)} className="px-4 py-2 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50">Selanjutnya</button>
                </div>
            )}

            {showModal && (
                <>
                    <div className="fixed inset-0 bg-black/30 z-40" onClick={() => setShowModal(false)} />
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
                            <h2 className="text-lg font-semibold text-gray-800 mb-4">{editing ? 'Edit Pelanggan' : 'Tambah Pelanggan'}</h2>
                            <div className="mb-3">
                                <Alert type={alert?.type} message={alert?.message} onClose={() => setAlert(null)} />
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama</label>
                                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                    <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Telepon</label>
                                    <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Alamat</label>
                                    <textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={2} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Batal</button>
                                <button onClick={save} className="px-4 py-2 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors">Simpan</button>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
