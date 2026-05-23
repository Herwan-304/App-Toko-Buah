import { useEffect } from 'react';
import { CheckCircle2, Info, XCircle, X } from 'lucide-react';

export default function PopupAlert({ type = 'info', message, visible = true, onClose }) {
    if (!message) return null;

    useEffect(() => {
        // keep component alive while visible state manages animation
    }, [visible, message]);

    const typeStyles = {
        success: 'bg-emerald-600 text-white',
        error: 'bg-red-600 text-white',
        info: 'bg-sky-600 text-white',
    };

    const iconMap = {
        success: <CheckCircle2 className="h-5 w-5" />,
        error: <XCircle className="h-5 w-5" />,
        info: <Info className="h-5 w-5" />,
    };

    return (
        <div className={`fixed top-5 right-5 z-50 max-w-sm w-full rounded-3xl shadow-2xl border border-white/10 overflow-hidden transition-all duration-300 ease-out ${visible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-6 pointer-events-none'}`}>
            <div className={`relative flex items-start gap-3 p-4 ${typeStyles[type] || typeStyles.info}`}>
                <div className="mt-0.5">{iconMap[type]}</div>
                <div className="flex-1 text-sm font-medium leading-5">{message}</div>
                {onClose && (
                    <button onClick={onClose} className="rounded-full p-1 text-white/80 hover:text-white transition-colors">
                        <X className="h-4 w-4" />
                    </button>
                )}
            </div>
        </div>
    );
}
