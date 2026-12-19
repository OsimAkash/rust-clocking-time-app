import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

type Shift = {
    id: number;
    clocked_in_at: string;
    clocked_out_at: string | null;
};

type Props = {
    shifts: Shift[];
    active_shift: Shift | null;
    completed_seconds: number;
};

function formatDuration(value: number) {
    const seconds = Math.max(0, Math.floor(value));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return [hours, minutes, secs]
        .map((part) => String(part).padStart(2, '0'))
        .join(':');
}

function formatTime(value: string) {
    return new Date(value).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function Index({ shifts, active_shift, completed_seconds }: Props) {
    const [now, setNow] = useState(Date.now());
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(timer);
    }, []);

    const elapsed = active_shift
        ? Math.max(0, Math.floor((now - new Date(active_shift.clocked_in_at).getTime()) / 1000))
        : 0;

    function clock(url: string) {
        setBusy(true);
        router.post(url, {}, { preserveScroll: true, onFinish: () => setBusy(false) });
    }

    return (
        <>
            <Head title="Clock" />

            <div className="min-h-screen bg-[#FDFDFC] px-6 py-10 text-[#1b1b18] dark:bg-[#0a0a0a] dark:text-[#EDEDEC]">
                <main className="mx-auto w-full max-w-2xl space-y-6">
                    <header className="flex items-end justify-between">
                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight">Time Clock</h1>
                            <p className="mt-1 text-sm text-[#706f6c] dark:text-[#A1A09A]">
                                {new Date(now).toLocaleDateString([], {
                                    weekday: 'long',
                                    month: 'long',
                                    day: 'numeric',
                                })}
                            </p>
                        </div>
                        <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                                active_shift
                                    ? 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300'
                                    : 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                            }`}
                        >
                            {active_shift ? 'Clocked in' : 'Clocked out'}
                        </span>
                    </header>

                    <section className="rounded-xl border border-[#e3e3e0] bg-white p-8 text-center shadow-sm dark:border-[#3E3E3A] dark:bg-[#161615]">
                        <p className="text-sm text-[#706f6c] dark:text-[#A1A09A]">
                            {active_shift ? 'Clocked in for' : 'Total today'}
                        </p>
                        <p className="mt-2 font-mono text-5xl font-semibold tabular-nums">
                            {formatDuration(completed_seconds + elapsed)}
                        </p>
                        <p className="mt-2 text-sm text-[#706f6c] dark:text-[#A1A09A]">
                            {active_shift
                                ? `Since ${formatTime(active_shift.clocked_in_at)}`
                                : 'No active shift'}
                        </p>

                        <div className="mt-6 flex justify-center gap-3">
                            {active_shift ? (
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => clock('/clock-outs')}
                                    className="rounded-md bg-[#1b1b18] px-8 py-2.5 text-sm font-medium text-white transition hover:bg-black disabled:opacity-50 dark:bg-[#EDEDEC] dark:text-[#1C1C1A] dark:hover:bg-white"
                                >
                                    Clock out
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => clock('/clock-ins')}
                                    className="rounded-md bg-[#1b1b18] px-8 py-2.5 text-sm font-medium text-white transition hover:bg-black disabled:opacity-50 dark:bg-[#EDEDEC] dark:text-[#1C1C1A] dark:hover:bg-white"
                                >
                                    Clock in
                                </button>
                            )}
                        </div>
                    </section>

                    <section className="rounded-xl border border-[#e3e3e0] bg-white dark:border-[#3E3E3A] dark:bg-[#161615]">
                        <h2 className="border-b border-[#e3e3e0] px-6 py-4 text-sm font-medium dark:border-[#3E3E3A]">
                            Today&apos;s shifts
                        </h2>
                        {shifts.length === 0 ? (
                            <p className="px-6 py-8 text-center text-sm text-[#706f6c] dark:text-[#A1A09A]">
                                No shifts yet today.
                            </p>
                        ) : (
                            <ul className="divide-y divide-[#e3e3e0] dark:divide-[#3E3E3A]">
                                {shifts.map((shift) => (
                                    <li
                                        key={shift.id}
                                        className="flex items-center justify-between px-6 py-4 text-sm"
                                    >
                                        <span>
                                            {formatTime(shift.clocked_in_at)}
                                            <span className="mx-2 text-[#a1a09a]">→</span>
                                            {shift.clocked_out_at
                                                ? formatTime(shift.clocked_out_at)
                                                : 'Now'}
                                        </span>
                                        <span className="font-mono tabular-nums">
                                            {formatDuration(
                                                shift.clocked_out_at
                                                    ? (new Date(shift.clocked_out_at).getTime() -
                                                          new Date(shift.clocked_in_at).getTime()) /
                                                          1000
                                                    : elapsed,
                                            )}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </main>
            </div>
        </>
    );
}
