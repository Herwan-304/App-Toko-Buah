import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Shield, Store, User } from 'lucide-react';

export default function Users() {
    const { api } = useAuth();
    const [users, setUsers] = useState([]);

    useEffect(() => {
        api.get('/users').then((res) => setUsers(res.data)).catch(() => {});
    }, []);

    const roleIcons = { admin: Shield, owner: Store, cashier: User };
    const roleColors = { admin: 'bg-red-50 text-red-700', owner: 'bg-amber-50 text-amber-700', cashier: 'bg-blue-50 text-blue-700' };
    const roleLabels = { admin: 'Admin', owner: 'Pemilik', cashier: 'Kasir' };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Pengguna</h1>
            <p className="text-sm text-gray-500">Manajemen pengguna hanya tersedia untuk role Admin dan Pemilik.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {users.map((u) => {
                    const Icon = roleIcons[u.role] || User;
                    return (
                        <div key={u.id} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 font-bold text-lg">
                                        {u.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-800">{u.name}</h3>
                                        <p className="text-sm text-gray-500">{u.email}</p>
                                        {u.phone && <p className="text-xs text-gray-400">{u.phone}</p>}
                                    </div>
                                </div>
                            </div>
                            <div className="mt-3 flex items-center gap-2">
                                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${roleColors[u.role]}`}>
                                    <Icon className="h-3 w-3" />
                                    {roleLabels[u.role]}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
