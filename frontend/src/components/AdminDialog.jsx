
import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export default function AdminDialog({
    title,
    subtitle,
    busy,
    error,
    onClose,
    children
}) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const previous = document.activeElement;

        const firstInput =
            dialogRef.current?.querySelector(
                "input:not(:disabled), select:not(:disabled)"
            );

        (firstInput || dialogRef.current)?.focus();

        return () => {
            if (previous?.isConnected) {
                previous.focus();
            }
        };
    }, []);

    function handleKeyDown(e) {
        if (e.key === "Escape" && !busy) {
            onClose();
        }

        if (e.key !== "Tab") {
            return;
        }

        const elements = dialogRef.current.querySelectorAll(
            "button:not(:disabled), input:not(:disabled), " +
            "select:not(:disabled), textarea:not(:disabled), " +
            "a[href]"
        );

        if (elements.length === 0) {
            e.preventDefault();
            return;
        }

        const first = elements[0];
        const last = elements[elements.length - 1];

        if (!dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex
            items-center justify-center bg-slate-950/60
            p-4 backdrop-blur-sm">

            <section
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="admin-dialog-title"
                tabIndex={-1}
                onKeyDown={handleKeyDown}
                className="max-h-[90vh] w-full max-w-2xl
                    overflow-y-auto rounded-3xl
                    bg-white p-6 shadow-2xl">

                <div className="mb-6 flex
                    items-start justify-between gap-4">

                    <div>
                        <h2
                            id="admin-dialog-title"
                            className="text-2xl font-bold">

                            {title}
                        </h2>

                        {subtitle && (
                            <p className="mt-1 text-sm
                                text-slate-500">
                                {subtitle}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        disabled={busy}
                        onClick={onClose}
                        aria-label="Close dialog"
                        className="rounded-full p-2
                            text-slate-500 hover:bg-slate-100
                            disabled:opacity-40">

                        <X size={23} />
                    </button>
                </div>

                {error && (
                    <div role="alert" className="mb-5
                        rounded-xl border border-red-200
                        bg-red-50 p-3 text-sm text-red-700">

                        {error}
                    </div>
                )}

                {children}

            </section>
        </div>
    );
}
