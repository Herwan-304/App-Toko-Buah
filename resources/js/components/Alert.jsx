export default function Alert({ type = 'info', message, onClose }) {
    if (!message) return null;

    const baseStyle = 'rounded-2xl border px-4 py-3 text-sm flex items-start gap-3 justify-between';
    const typeStyles = {
        success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
        error: 'bg-red-50 border-red-200 text-red-800',
        info: 'bg-blue-50 border-blue-200 text-blue-800',
    };

    return (
        <div className={`${baseStyle} ${typeStyles[type] || typeStyles.info}`}> 
            <div className="flex-1">{message}</div>
            {onClose && (
                <button onClick={onClose} className="text-sm font-semibold text-current opacity-70 hover:opacity-100">×</button>
            )}
        </div>
    );
}
