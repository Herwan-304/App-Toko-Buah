import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import Alert from '../components/Alert';
import PopupAlert from '../components/PopupAlert';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Categories() {
    const { api, hasRole } = useAuth();
    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({ name: '', description: '' });
    const [alert, setAlert] = useState(null);
    const [alertVisible, setAlertVisible] = useState(false);
    const [confirmTarget, setConfirmTarget] = useState(null);
    const alertTimeout = useRef();
    const alertHideTimeout = useRef();

    useEffect(() => {
        return () => {
            clearTimeout(alertTimeout.current);
            clearTimeout(alertHideTimeout.current);
        };
    }, []);

    useEffect(() => { load(); }, []);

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
        const res = await api.get('/categories');
        setCategories(res.data);
    };

    const askDelete = (id) => setConfirmTarget({ id, message: 'Yakin ingin menghapus kategori ini?' });
    const handleDelete = async () => {
        if (!confirmTarget) return;
        try {
            await api.delete(`/categories/${confirmTarget.id}`);
            showAlert('success', 'Kategori berhasil dihapus');
            load();
        } catch (err) {
            showAlert('error', err.response?.data?.message || 'Gagal menghapus');
        } finally {
            setConfirmTarget(null);
        }
    };

    const openCreate = () => { setEditing(null); setForm({ name: '', description: '' }); setShowModal(true); };
    const openEdit = (cat) => { setEditing(cat); setForm({ name: cat.name, description: cat.description || '' }); setShowModal(true); };

    const save = async () => {
        try {
            if (editing) {
                await api.post(`/categories/${editing.id}`, { ...form, _method: 'PUT' });
                showAlert('success', 'Kategori berhasil diperbarui');
            } else {
                await api.post('/categories', form);
                showAlert('success', 'Kategori berhasil ditambahkan');
            }
            load();
            setTimeout(() => setShowModal(false), 600);
        } catch (err) {
            showAlert('error', err.response?.data?.message || 'Gagal menyimpan kategori');
        }
    };

    const remove = async (id) => askDelete(id);

    const filtered = categories.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="space-y-6">
            <PopupAlert type={alert?.type} message={alert?.message} visible={alertVisible} onClose={closeAlert} />
            <ConfirmDialog
                open={!!confirmTarget}
                title="Hapus Kategori"
                message={confirmTarget?.message}
                confirmText="Hapus"
                cancelText="Batal"
                variant="danger"
                onConfirm={handleDelete}
                onCancel={() => setConfirmTarget(null)}
            />
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-3">
                    <h1 className="text-2xl font-bold text-gray-800">Kategori</h1>
                </div>
                {hasRole('admin', 'owner') && (
                    <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium">
                        <Plus className="h-4 w-4" /> Tambah Kategori
                    </button>
                )}
            </div>

            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari kategori..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filtered.map((cat) => (
                    <div key={cat.id} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <h3 className="font-semibold text-gray-800">{cat.name}</h3>
                                <p className="text-sm text-gray-500 mt-1 line-clamp-2">{cat.description || '-'}</p>
                                <p className="text-xs text-gray-400 mt-2">{cat.products_count} produk</p>
                            </div>
                        </div>
                        {hasRole('admin', 'owner') && (
                            <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                                <button onClick={() => openEdit(cat)} className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium">
                                    <Edit2 className="h-3 w-3" /> Edit
                                </button>
                                <button onClick={() => askDelete(cat.id)} className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-medium">
                                    <Trash2 className="h-3 w-3" /> Hapus
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {showModal && (
                <>
                    <div className="fixed inset-0 bg-black/30 z-40" onClick={() => setShowModal(false)} />
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
                            <h2 className="text-lg font-semibold text-gray-800 mb-4">{editing ? 'Edit Kategori' : 'Tambah Kategori'}</h2>
                            <div className="mb-3">
                                <Alert type={alert?.type} message={alert?.message} onClose={() => setAlert(null)} />
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama</label>
                                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                                    <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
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
