import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { TrendingUp, ShoppingBag, DollarSign, Wallet, Banknote, QrCode } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function Reports() {
    const { api } = useAuth();
    const [data, setData] = useState(null);
    const [period, setPeriod] = useState('month');

    useEffect(() => {
        api.get(`/transactions/report/data?period=${period}`).then((res) => setData(res.data));
    }, [period]);

    if (!data) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div></div>;

    const formatRupiah = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);

    const paymentIcons = { cash: Wallet, transfer: Banknote, qris: QrCode };
    const paymentLabels = { cash: 'Tunai', transfer: 'Transfer', qris: 'QRIS' };
    const paymentColors = { cash: 'bg-green-50 text-green-700', transfer: 'bg-blue-50 text-blue-700', qris: 'bg-purple-50 text-purple-700' };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h1 className="text-2xl font-bold text-gray-800">Laporan</h1>
                <select value={period} onChange={(e) => setPeriod(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                    <option value="today">Hari Ini</option>
                    <option value="week">Minggu Ini</option>
                    <option value="month">Bulan Ini</option>
                    <option value="year">Tahun Ini</option>
                </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Total Pendapatan</p>
                            <p className="text-xl font-bold text-gray-800 mt-1">{formatRupiah(data.total_revenue)}</p>
                        </div>
                        <div className="bg-emerald-50 p-3 rounded-lg"><DollarSign className="h-6 w-6 text-emerald-600" /></div>
                    </div>
                </div>
                <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Total Transaksi</p>
                            <p className="text-xl font-bold text-gray-800 mt-1">{data.total_transactions}</p>
                        </div>
                        <div className="bg-blue-50 p-3 rounded-lg"><ShoppingBag className="h-6 w-6 text-blue-600" /></div>
                    </div>
                </div>
                <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Rata-rata Transaksi</p>
                            <p className="text-xl font-bold text-gray-800 mt-1">{data.total_transactions > 0 ? formatRupiah(data.total_revenue / data.total_transactions) : 'Rp0'}</p>
                        </div>
                        <div className="bg-orange-50 p-3 rounded-lg"><TrendingUp className="h-6 w-6 text-orange-600" /></div>
                    </div>
                </div>
                <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Metode Terbanyak</p>
                            <p className="text-xl font-bold text-gray-800 mt-1 capitalize">
                                {data.payment_method_stats?.sort((a, b) => b.count - a.count)?.[0]?.payment_method || '-'}
                            </p>
                        </div>
                        <div className="bg-teal-50 p-3 rounded-lg"><Wallet className="h-6 w-6 text-teal-600" /></div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                    <h2 className="font-semibold text-gray-800 mb-4">Pendapatan Harian</h2>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.daily_revenue}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => v?.slice(5) || ''} />
                                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                                <Tooltip formatter={(v) => [formatRupiah(v), 'Pendapatan']} />
                                <Bar dataKey="revenue" fill="#059669" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                    <h2 className="font-semibold text-gray-800 mb-4">Metode Pembayaran</h2>
                    <div className="space-y-4">
                        {data.payment_method_stats?.map((stat) => {
                            const Icon = paymentIcons[stat.payment_method] || Wallet;
                            const colorClass = paymentColors[stat.payment_method] || 'bg-gray-50 text-gray-700';
                            const percentage = data.total_transactions > 0 ? ((stat.count / data.total_transactions) * 100).toFixed(1) : 0;
                            return (
                                <div key={stat.payment_method} className="flex items-center gap-4">
                                    <div className={`p-2 rounded-lg ${colorClass}`}>
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="font-medium text-gray-700">{paymentLabels[stat.payment_method] || stat.payment_method}</span>
                                            <span className="text-gray-500">{stat.count} transaksi</span>
                                        </div>
                                        <div className="w-full bg-gray-100 rounded-full h-2">
                                            <div className="bg-emerald-500 h-2 rounded-full transition-all" style={{ width: `${percentage}%` }} />
                                        </div>
                                        <p className="text-xs text-gray-400 mt-1">{formatRupiah(stat.total)} ({percentage}%)</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
