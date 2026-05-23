import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import {
    TrendingUp, ShoppingBag, Users, Package, DollarSign, AlertTriangle,
    Clock, ArrowUpRight, Wallet
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
    const { api } = useAuth();
    const [data, setData] = useState(null);
    const [period, setPeriod] = useState('today');

    useEffect(() => {
        api.get(`/dashboard?period=${period}`).then((res) => setData(res.data));
    }, [period]);

    if (!data) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div></div>;

    const formatRupiah = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

    const cards = [
        { label: 'Pendapatan', value: formatRupiah(data.total_revenue), icon: DollarSign, color: 'bg-emerald-500', bg: 'bg-emerald-50', text: 'text-emerald-700' },
        { label: 'Transaksi', value: data.total_transactions, icon: TrendingUp, color: 'bg-blue-500', bg: 'bg-blue-50', text: 'text-blue-700' },
        { label: 'Produk', value: data.total_products, icon: Package, color: 'bg-purple-500', bg: 'bg-purple-50', text: 'text-purple-700' },
        { label: 'Pelanggan', value: data.total_customers, icon: Users, color: 'bg-orange-500', bg: 'bg-orange-50', text: 'text-orange-700' },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
                <select value={period} onChange={(e) => setPeriod(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                    <option value="today">Hari Ini</option>
                    <option value="week">Minggu Ini</option>
                    <option value="month">Bulan Ini</option>
                    <option value="year">Tahun Ini</option>
                </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {cards.map((card) => (
                    <div key={card.label} className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">{card.label}</p>
                                <p className="text-xl font-bold text-gray-800 mt-1">{card.value}</p>
                            </div>
                            <div className={`${card.bg} p-3 rounded-lg`}>
                                <card.icon className={`h-6 w-6 ${card.text}`} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                    <h2 className="font-semibold text-gray-800 mb-4">Pendapatan 7 Hari Terakhir</h2>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.chart_data}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `Rp${(v / 1000).toFixed(0)}k`} />
                                <Tooltip formatter={(v) => [formatRupiah(v), 'Pendapatan']} />
                                <Bar dataKey="revenue" fill="#059669" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                        <h2 className="font-semibold text-gray-800 mb-3">Stok Menipis</h2>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-lg">
                                <AlertTriangle className="h-5 w-5 text-amber-500" />
                                <div>
                                    <p className="text-sm font-medium text-amber-700">{data.low_stock} Produk stok menipis</p>
                                    <p className="text-xs text-amber-500">Stok di bawah 10</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg">
                                <AlertTriangle className="h-5 w-5 text-red-500" />
                                <div>
                                    <p className="text-sm font-medium text-red-700">{data.out_of_stock} Produk habis</p>
                                    <p className="text-xs text-red-500">Stok 0</p>
                                </div>
                            </div>
                        </div>
                        <Link to="/products" className="mt-3 inline-flex items-center gap-1 text-sm text-emerald-600 hover:text-emerald-700 font-medium">
                            Kelola Produk <ArrowUpRight className="h-3 w-3" />
                        </Link>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                        <h2 className="font-semibold text-gray-800 mb-3">Transaksi Terbaru</h2>
                        <div className="space-y-2">
                            {data.recent_transactions?.slice(0, 5).map((trx) => (
                                <div key={trx.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                                    <div>
                                        <p className="text-sm font-medium text-gray-700">{trx.invoice_number}</p>
                                        <p className="text-xs text-gray-400">{trx.user?.name}</p>
                                    </div>
                                    <span className="text-sm font-semibold text-gray-800">{formatRupiah(trx.total_amount)}</span>
                                </div>
                            ))}
                        </div>
                        <Link to="/transactions" className="mt-3 inline-flex items-center gap-1 text-sm text-emerald-600 hover:text-emerald-700 font-medium">
                            Lihat Semua <ArrowUpRight className="h-3 w-3" />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
