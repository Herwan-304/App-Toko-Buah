import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import Alert from '../components/Alert';
import PopupAlert from '../components/PopupAlert';
import ConfirmDialog from '../components/ConfirmDialog';

export default function Products() {
    const { api, hasRole } = useAuth();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [alert, setAlert] = useState(null);
    const [alertVisible, setAlertVisible] = useState(false);
    const [confirmTarget, setConfirmTarget] = useState(null);
    const alertTimeout = useRef();
    const alertHideTimeout = useRef();
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({ name: '', category_id: '', price: '', stock: '', description: '', barcode: '' });
    const [page, setPage] = useState(1);
    const [meta, setMeta] = useState(null);

    useEffect(() => {
        api.get('/categories').then((res) => setCategories(res.data));
    }, []);

    useEffect(() => { load(); }, [page, search, categoryFilter]);

    const load = async () => {
        const params = { page, per_page: 20 };
        if (search) params.search = search;
        if (categoryFilter) params.category_id = categoryFilter;
        const res = await api.get('/products', { params });
        setProducts(res.data.data);
        setMeta(res.data);
    };

    const askDelete = (id) => setConfirmTarget({ id, message: 'Yakin ingin menghapus produk ini?' });
    const handleDelete = async () => {
        if (!confirmTarget) return;
        try {
            await api.delete(`/products/${confirmTarget.id}`);
            showAlert('success', 'Produk berhasil dihapus');
            load();
        } catch (err) {
            showAlert('error', err.response?.data?.message || 'Gagal menghapus');
        } finally {
            setConfirmTarget(null);
        }
    };

    const formatRupiah = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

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

    const openCreate = () => { setEditing(null); setForm({ name: '', category_id: '', price: '', stock: '', description: '', barcode: '' }); setShowModal(true); };
    const openEdit = (prod) => { setEditing(prod); setForm({ name: prod.name, category_id: prod.category_id, price: prod.price, stock: prod.stock, description: prod.description || '', barcode: prod.barcode || '' }); setShowModal(true); };

    const save = async () => {
        // Client-side validation before sending
        if (!form.name || form.name.trim() === '') {
            showAlert('error', 'Nama produk harus diisi');
            return;
        }
        if (!form.category_id) {
            showAlert('error', 'Kategori harus dipilih');
            return;
        }
        const priceVal = parseFloat(form.price);
        if (Number.isNaN(priceVal) || priceVal < 0) {
            showAlert('error', 'Harga tidak valid');
            return;
        }
        const stockVal = parseFloat(form.stock);
        if (Number.isNaN(stockVal) || stockVal < 0) {
            showAlert('error', 'Stok tidak valid');
            return;
        }

        const fd = new FormData();
        fd.append('name', form.name);
        fd.append('category_id', form.category_id);
        fd.append('price', priceVal);
        fd.append('stock', stockVal);
        if (form.description) fd.append('description', form.description);
        if (form.barcode) fd.append('barcode', form.barcode);

        try {
            if (editing) {
                fd.append('_method', 'PUT');
                await api.post(`/products/${editing.id}`, fd);
                showAlert('success', 'Produk berhasil diperbarui');
            } else {
                await api.post('/products', fd);
                showAlert('success', 'Produk berhasil ditambahkan');
            }
            load();
            setTimeout(() => setShowModal(false), 600);
        } catch (err) {
            const message = err.response?.data?.message || 'Gagal menyimpan produk';
            // If validation errors array provided by backend, show first
            if (err.response?.data?.errors) {
                const errs = err.response.data.errors;
                const first = Object.values(errs)[0];
                if (Array.isArray(first) && first.length) {
                    showAlert('error', first[0]);
                } else {
                    showAlert('error', message);
                }
            } else {
                showAlert('error', message);
            }
        }
    };

    const remove = async (id) => {
        askDelete(id);
    };

    return (
        <div className="space-y-6">
            <PopupAlert type={alert?.type} message={alert?.message} visible={alertVisible} onClose={closeAlert} />
            <ConfirmDialog
                open={!!confirmTarget}
                title="Hapus Produk"
                message={confirmTarget?.message}
                confirmText="Hapus"
                cancelText="Batal"
                variant="danger"
                onConfirm={handleDelete}
                onCancel={() => setConfirmTarget(null)}
            />
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="space-y-3">
                    <h1 className="text-2xl font-bold text-gray-800">Produk</h1>
                </div>
                {hasRole('admin', 'owner') && (
                    <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium">
                        <Plus className="h-4 w-4" /> Tambah Produk
                    </button>
                )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Cari produk..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
                <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                    <option value="">Semua Kategori</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-gray-50 text-gray-600">
                                <th className="text-left px-4 py-3 font-medium">Nama</th>
                                <th className="text-left px-4 py-3 font-medium">Kategori</th>
                                <th className="text-right px-4 py-3 font-medium">Harga</th>
                                <th className="text-center px-4 py-3 font-medium">Stok</th>
                                <th className="text-center px-4 py-3 font-medium">Barcode</th>
                                {hasRole('admin', 'owner') && <th className="text-center px-4 py-3 font-medium">Aksi</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {products.map((prod) => (
                                <tr key={prod.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium text-gray-800">{prod.name}</td>
                                    <td className="px-4 py-3 text-gray-500">{prod.category?.name}</td>
                                    <td className="px-4 py-3 text-right font-medium">{formatRupiah(prod.price)}</td>
                                    <td className="px-4 py-3 text-center">
                                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${prod.stock > 10 ? 'bg-green-50 text-green-700' : prod.stock > 0 ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>
                                            {new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(prod.stock)}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-center text-gray-500">{prod.barcode || '-'}</td>
                                    {hasRole('admin', 'owner') && (
                                        <td className="px-4 py-3 text-center">
                                            <div className="flex justify-center gap-2">
                                                <button onClick={() => openEdit(prod)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><Edit2 className="h-4 w-4" /></button>
                                                <button onClick={() => remove(prod.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="h-4 w-4" /></button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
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
                            <h2 className="text-lg font-semibold text-gray-800 mb-4">{editing ? 'Edit Produk' : 'Tambah Produk'}</h2>
                            <div className="mb-3">
                                <Alert type={alert?.type} message={alert?.message} onClose={() => setAlert(null)} />
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama Produk</label>
                                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                                    <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none">
                                        <option value="">Pilih Kategori</option>
                                        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Harga</label>
                                        <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Stok</label>
                                        <input type="number" step="0.01" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Barcode</label>
                                    <input value={form.barcode} onChange={(e) => setForm({ ...form, barcode: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                                    <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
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
