export default function ConfirmDialog({ open, title = 'Konfirmasi', message, confirmText = 'Ya', cancelText = 'Batal', variant = 'danger', onConfirm, onCancel }) {
    if (!open) return null;

    const styles = {
        danger: {
            panel: 'bg-red-50 border-red-200',
            title: 'text-red-900',
            confirm: 'bg-red-600 text-white hover:bg-red-700',
        },
        warning: {
            panel: 'bg-amber-50 border-amber-200',
            title: 'text-amber-900',
            confirm: 'bg-amber-600 text-white hover:bg-amber-700',
        },
        info: {
            panel: 'bg-sky-50 border-sky-200',
            title: 'text-sky-900',
            confirm: 'bg-sky-600 text-white hover:bg-sky-700',
        },
    };

    const variantStyles = styles[variant] || styles.danger;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className={`w-full max-w-sm rounded-3xl shadow-2xl border overflow-hidden ${variantStyles.panel}`}>
                <div className={`px-6 py-5 border-b ${variantStyles.panel.includes('border-') ? '' : 'border-gray-200'}`}>
                    <h2 className={`text-lg font-semibold ${variantStyles.title}`}>{title}</h2>
                </div>
                <div className="px-6 py-5">
                    <p className="text-sm text-gray-600">{message}</p>
                </div>
                <div className="flex gap-3 px-6 py-4 bg-gray-50 justify-end">
                    <button onClick={onCancel} className="px-4 py-2 text-sm font-medium rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors">{cancelText}</button>
                    <button onClick={onConfirm} className={`px-4 py-2 text-sm font-medium rounded-xl transition-colors ${variantStyles.confirm}`}>{confirmText}</button>
                </div>
            </div>
        </div>
    );
}
