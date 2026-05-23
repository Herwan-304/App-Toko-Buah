import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Search, Trash2, Plus, Minus, ShoppingCart, X, Wallet, Banknote, QrCode, CheckCircle } from 'lucide-react';
import Alert from '../components/Alert';
import PopupAlert from '../components/PopupAlert';

export default function Pos() {
    const { api, user } = useAuth();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [cart, setCart] = useState([]);
    const [customerId, setCustomerId] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [paymentAmount, setPaymentAmount] = useState('');
    const [showPayment, setShowPayment] = useState(false);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(null);
    const [alert, setAlert] = useState(null);
    const [alertVisible, setAlertVisible] = useState(false);
    const alertTimeout = useRef();
    const alertHideTimeout = useRef();
    const [customerSearch, setCustomerSearch] = useState('');

    useEffect(() => {
        api.get('/products?per_page=100').then((res) => setProducts(res.data.data));
        api.get('/categories').then((res) => setCategories(res.data));
        api.get('/customers?per_page=100').then((res) => setCustomers(res.data.data));
    }, []);

    const filteredProducts = products.filter((p) => {
        const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || (p.barcode && p.barcode.includes(search));
        const matchCategory = !categoryFilter || p.category_id === parseInt(categoryFilter);
        return matchSearch && matchCategory;
    });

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

    const formatQuantity = (value) => new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value);

    const addToCart = (product) => {
        setCart((prev) => {
            const existing = prev.find((item) => item.product_id === product.id);
            const stock = parseFloat(product.stock || 0);
            if (existing) {
                const nextQty = Math.round((parseFloat(existing.quantity) + 1) * 100) / 100;
                if (nextQty > stock) {
                    showAlert('error', `Stok ${product.name} tidak mencukupi. Tersedia: ${formatQuantity(stock)}`);
                    return prev;
                }
                showAlert('success', `${product.name} berhasil ditambahkan ke keranjang`);
                return prev.map((item) => item.product_id === product.id ? { ...item, quantity: nextQty } : item);
            }
            if (stock <= 0) {
                showAlert('error', `Stok ${product.name} sudah habis`);
                return prev;
            }
            showAlert('success', `${product.name} berhasil ditambahkan ke keranjang`);
            return [...prev, { product_id: product.id, name: product.name, price: parseFloat(product.price), quantity: 1, stock }];
        });
    };

    const updateQuantity = (productId, delta) => {
        setCart((prev) => prev.map((item) => {
            if (item.product_id !== productId) return item;
            const newQty = Math.round((parseFloat(item.quantity) + delta) * 100) / 100;
            const stock = parseFloat(item.stock || 0);
            if (newQty <= 0) return null;
            if (newQty > stock) {
                showAlert('error', `Stok ${item.name} tidak mencukupi. Tersedia: ${formatQuantity(stock)}`);
                return item;
            }
            return { ...item, quantity: newQty };
        }).filter(Boolean));
    };

    const setQuantity = (productId, value) => {
        setCart((prev) => prev.map((item) => {
            if (item.product_id !== productId) return item;
            if (value === '') return item;
            const parsed = parseFloat(value);
            if (Number.isNaN(parsed)) return item;
            const quantity = Math.round(parsed * 100) / 100;
            const stock = parseFloat(item.stock || 0);
            if (quantity <= 0) return null;
            if (quantity > stock) {
                showAlert('error', `Stok ${item.name} tidak mencukupi. Tersedia: ${formatQuantity(stock)}`);
                return { ...item, quantity: stock };
            }
            return { ...item, quantity };
        }).filter(Boolean));
    };

    const removeFromCart = (productId) => {
        setCart((prev) => prev.filter((item) => item.product_id !== productId));
        showAlert('success', 'Item berhasil dihapus dari keranjang');
    };

    const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const changeAmount = Math.max(0, parseFloat(paymentAmount || 0) - totalAmount);

    const formatRupiah = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

    const filteredCustomers = customers.filter((c) =>
        c.name.toLowerCase().includes(customerSearch.toLowerCase()) || (c.phone && c.phone.includes(customerSearch))
    );

    const handlePayment = async () => {
        if (cart.length === 0) return;
        setLoading(true);
        try {
            const res = await api.post('/transactions', {
                customer_id: customerId || null,
                payment_method: paymentMethod,
                payment_amount: parseFloat(paymentAmount),
                items: cart.map((item) => ({ product_id: item.product_id, quantity: item.quantity })),
            });
            setSuccess(res.data);
            setCart([]);
            setPaymentAmount('');
            setCustomerId('');
            setShowPayment(false);
        } catch (err) {
            showAlert('error', err.response?.data?.message || 'Transaksi gagal');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="max-w-lg mx-auto mt-12 text-center">
                <div className="bg-white rounded-2xl shadow-xl p-8">
                    <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="h-8 w-8 text-emerald-600" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-800">Transaksi Berhasil!</h2>
                    <p className="text-gray-500 mt-1">{success.invoice_number}</p>
                    <p className="text-2xl font-bold text-emerald-600 mt-4">{formatRupiah(success.total_amount)}</p>
                    <div className="text-sm text-gray-500 space-y-1 mt-4">
                        <p>Pembayaran: {formatRupiah(success.payment_amount)}</p>
                        <p>Kembalian: {formatRupiah(success.change_amount)}</p>
                        <p>Metode: {success.payment_method}</p>
                    </div>
                    <div className="flex gap-3 justify-center mt-6">
                        <button onClick={() => setSuccess(null)} className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium">Transaksi Baru</button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <>
            <PopupAlert type={alert?.type} message={alert?.message} onClose={() => setAlert(null)} />
            <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-8rem)]">
            <div className="flex-1 flex flex-col">
                <div className="flex flex-col sm:flex-row gap-3 mb-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari produk..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none" />
                    </div>
                    <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                        <option value="">Semua</option>
                        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>

                <div className="flex-1 overflow-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 content-start">
                    {filteredProducts.map((product) => (
                        <button key={product.id} onClick={() => addToCart(product)} disabled={parseFloat(product.stock || 0) === 0}
                            className={`bg-white rounded-xl border border-gray-200 p-3 text-left hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed ${parseFloat(product.stock || 0) === 0 ? 'opacity-50' : 'hover:border-emerald-300'}`}>
                            <div className="w-full aspect-square bg-linear-to-br from-emerald-50 to-teal-50 rounded-lg flex items-center justify-center mb-2">
                                <span className="text-3xl">🍎</span>
                            </div>
                            <p className="text-sm font-medium text-gray-800 line-clamp-1">{product.name}</p>
                            <p className="text-sm font-bold text-emerald-600 mt-1">{formatRupiah(product.price)}</p>
                            <p className={`text-xs ${product.stock > 0 ? 'text-gray-400' : 'text-red-500'}`}>
                                {product.stock > 0 ? `Stok: ${formatQuantity(product.stock)}` : 'Habis'}
                            </p>
                        </button>
                    ))}
                </div>
            </div>

            <div className="w-full lg:w-96 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col">
                <PopupAlert type={alert?.type} message={alert?.message} visible={alertVisible} onClose={closeAlert} />
            <div className="p-4 border-b border-gray-200">
                    <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                        <ShoppingCart className="h-5 w-5 text-emerald-600" />
                        Keranjang ({cart.length})
                    </h2>
                </div>

                <div className="flex-1 overflow-auto p-4 space-y-3">
                    {cart.length === 0 ? (
                        <p className="text-sm text-gray-400 text-center py-8">Belum ada produk</p>
                    ) : (
                        cart.map((item) => (
                            <div key={item.product_id} className="bg-gray-50 rounded-lg p-3">
                                <div className="flex items-start gap-3">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-gray-800 truncate">{item.name}</p>
                                        <p className="text-xs text-gray-500">{formatRupiah(item.price)} / pcs</p>
                                    </div>
                                    <button onClick={() => removeFromCart(item.product_id)} className="p-1 text-red-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                                </div>
                                <div className="mt-3 grid grid-cols-[auto_1fr_auto] items-center gap-3">
                                    <button onClick={() => updateQuantity(item.product_id, -0.1)} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"><Minus className="h-3 w-3" /></button>
                                    <div className="text-center">
                                        <input type="number" step="0.1" min="0.1" value={item.quantity} onChange={(e) => setQuantity(item.product_id, e.target.value)}
                                            className="w-24 text-center text-sm font-medium px-2 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                                        <p className="text-xs text-gray-500 mt-1">Stok {formatQuantity(item.stock)}</p>
                                    </div>
                                    <button onClick={() => updateQuantity(item.product_id, 0.1)} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"><Plus className="h-3 w-3" /></button>
                                </div>
                                <div className="mt-3 flex justify-between items-center">
                                    <p className="text-sm text-gray-500">Subtotal</p>
                                    <p className="text-sm font-semibold text-gray-800">{formatRupiah(item.price * item.quantity)}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-4 border-t border-gray-200">
                    <div className="space-y-3">
                        <div>
                            <label className="block text-xs text-gray-500 mb-1">Pelanggan (opsional)</label>
                            <input value={customerSearch} onChange={(e) => setCustomerSearch(e.target.value)} placeholder="Cari pelanggan..." className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none mb-1" />
                            {customerSearch && (
                                <div className="max-h-32 overflow-auto border border-gray-200 rounded-lg mb-2">
                                    {filteredCustomers.map((c) => (
                                        <button key={c.id} onClick={() => { setCustomerId(c.id); setCustomerSearch(c.name); }} className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50">{c.name} - {c.phone}</button>
                                    ))}
                                </div>
                            )}
                            {customerId && !customerSearch && (
                                <button onClick={() => { setCustomerId(''); setCustomerSearch(''); }} className="text-xs text-red-500">Hapus pelanggan</button>
                            )}
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Total</span>
                            <span className="text-xl font-bold text-gray-800">{formatRupiah(totalAmount)}</span>
                        </div>
                        <button onClick={() => setShowPayment(true)} disabled={cart.length === 0}
                            className="w-full py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                            Bayar
                        </button>
                    </div>
                </div>
            </div>

            {showPayment && (
                <>
                    <div className="fixed inset-0 bg-black/30 z-40" onClick={() => setShowPayment(false)} />
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
                            <h2 className="text-lg font-semibold text-gray-800 mb-4">Pembayaran</h2>
                            <div className="space-y-4">
                                <div>
                                    <p className="text-sm text-gray-500">Total Belanja</p>
                                    <p className="text-2xl font-bold text-gray-800">{formatRupiah(totalAmount)}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Metode Pembayaran</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {[
                                            { value: 'cash', label: 'Tunai', icon: Wallet },
                                            { value: 'transfer', label: 'Transfer', icon: Banknote },
                                            { value: 'qris', label: 'QRIS', icon: QrCode },
                                        ].map((m) => (
                                            <button key={m.value} onClick={() => setPaymentMethod(m.value)}
                                                className={`flex flex-col items-center gap-1 p-3 rounded-lg border text-sm transition-colors ${paymentMethod === m.value ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200 hover:bg-gray-50'}`}>
                                                <m.icon className="h-5 w-5" />
                                                {m.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Jumlah Bayar</label>
                                    <input type="number" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)}
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-lg font-semibold" />
                                </div>
                                {parseFloat(paymentAmount || 0) >= totalAmount && (
                                    <div className="bg-blue-50 rounded-lg p-3 text-sm">
                                        <p className="text-blue-700">Kembalian: <span className="font-bold">{formatRupiah(changeAmount)}</span></p>
                                    </div>
                                )}
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button onClick={() => setShowPayment(false)} className="flex-1 px-4 py-2.5 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">Batal</button>
                                <button onClick={handlePayment} disabled={loading || !paymentAmount || parseFloat(paymentAmount) < totalAmount}
                                    className="flex-1 px-4 py-2.5 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium disabled:opacity-50">
                                    {loading ? 'Memproses...' : 'Bayar'}
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
        </>
    );
}
