import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useState } from 'react';
import {
    LayoutDashboard, Package, ShoppingCart, Users, ClipboardList,
    BarChart3, UserCog, LogOut, Menu, X, Apple, Store, ChevronDown
} from 'lucide-react';

const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'owner', 'cashier'] },
    { to: '/pos', label: 'POS / Transaksi', icon: ShoppingCart, roles: ['admin', 'owner', 'cashier'] },
    { to: '/products', label: 'Produk', icon: Package, roles: ['admin', 'owner'] },
    { to: '/categories', label: 'Kategori', icon: Apple, roles: ['admin', 'owner'] },
    { to: '/customers', label: 'Pelanggan', icon: Users, roles: ['admin', 'owner', 'cashier'] },
    { to: '/transactions', label: 'Riwayat', icon: ClipboardList, roles: ['admin', 'owner', 'cashier'] },
    { to: '/reports', label: 'Laporan', icon: BarChart3, roles: ['admin', 'owner'] },
    { to: '/users', label: 'Pengguna', icon: UserCog, roles: ['admin', 'owner'] },
];

export default function Layout() {
    const { user, logout, hasRole } = useAuth();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const filteredNav = navItems.filter((item) => hasRole(...item.roles));

    return (
        <div className="min-h-screen bg-gray-50 flex">
            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:inset-auto ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="h-16 flex items-center gap-2 px-6 border-b border-gray-200">
                    <Store className="h-7 w-7 text-emerald-600" />
                    <span className="font-bold text-lg text-gray-800">Toko Buah</span>
                </div>
                <nav className="p-4 space-y-1">
                    {filteredNav.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            onClick={() => setSidebarOpen(false)}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-emerald-50 text-emerald-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`
                            }
                        >
                            <item.icon className="h-5 w-5" />
                            {item.label}
                        </NavLink>
                    ))}
                </nav>
            </aside>

            {sidebarOpen && <div className="fixed inset-0 bg-black/30 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-6">
                    <button className="lg:hidden p-2 rounded-lg hover:bg-gray-100" onClick={() => setSidebarOpen(true)}>
                        {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                    </button>

                    <div className="hidden lg:block" />

                    <div className="relative">
                        <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 transition-colors">
                            <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                                {user?.name?.charAt(0)?.toUpperCase()}
                            </div>
                            <div className="text-left hidden sm:block">
                                <p className="text-sm font-medium text-gray-700">{user?.name}</p>
                                <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
                            </div>
                            <ChevronDown className="h-4 w-4 text-gray-400 hidden sm:block" />
                        </button>
                        {profileOpen && (
                            <>
                                <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
                                    <div className="px-4 py-2 border-b border-gray-100">
                                        <p className="text-sm font-medium">{user?.email}</p>
                                    </div>
                                    <button onClick={handleLogout} className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors">
                                        <LogOut className="h-4 w-4" />
                                        Keluar
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </header>

                <main className="flex-1 p-4 lg:p-6 overflow-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
