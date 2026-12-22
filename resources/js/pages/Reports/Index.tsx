import { Head, Link } from '@inertiajs/react';

type Entry = {
    id: number;
    clocked_in_at: string;
    clocked_out_at: string | null;
    paused_seconds: number;
    description: string | null;
};

type Props = {
    entries: Entry[];
    total_seconds: number;
    billable_seconds: number;
};

function duration(seconds: number) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
}

function entrySeconds(entry: Entry) {
    if (!entry.clocked_out_at) return 0;
    return Math.max(
        0,
        Math.floor(
            (new Date(entry.clocked_out_at).getTime() - new Date(entry.clocked_in_at).getTime()) / 1000 -
                entry.paused_seconds,
        ),
    );
}

export default function Index({ entries, total_seconds, billable_seconds }: Props) {
    const today = new Date();
    const week = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(today);
        date.setDate(today.getDate() - (6 - index));
        const seconds = entries.reduce((total, entry) => {
            const startedAt = new Date(entry.clocked_in_at);
            return startedAt.toDateString() === date.toDateString() ? total + entrySeconds(entry) : total;
        }, 0);

        return {
            date,
            seconds,
        };
    });
    const maxSeconds = Math.max(...week.map((day) => day.seconds), 1);

    return (
        <>
            <Head title="Reports" />
            <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 sm:px-8 sm:py-12 dark:bg-slate-950 dark:text-slate-100">
                <div className="mx-auto max-w-5xl">
                    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <Link
                                href="/"
                                className="text-sm font-semibold tracking-wide text-indigo-600 dark:text-indigo-400"
                            >
                                ← CLOCKWISE
                            </Link>
                            <h1 className="mt-4 text-3xl font-semibold tracking-tight">Reports & analytics</h1>
                            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                A clear view of your last seven days.
                            </p>
                        </div>
                        <nav className="flex gap-2 text-sm">
                            <Link
                                href="/projects"
                                className="rounded-lg px-3 py-2 hover:bg-white dark:hover:bg-slate-900"
                            >
                                Projects
                            </Link>
                            <Link
                                href="/timesheets"
                                className="rounded-lg px-3 py-2 hover:bg-white dark:hover:bg-slate-900"
                            >
                                Timesheets
                            </Link>
                            <Link
                                href="/notifications"
                                className="rounded-lg px-3 py-2 hover:bg-white dark:hover:bg-slate-900"
                            >
                                Notifications
                            </Link>
                            <Link
                                href="/activity"
                                className="rounded-lg px-3 py-2 hover:bg-white dark:hover:bg-slate-900"
                            >
                                Activity
                            </Link>
                        </nav>
                    </header>

                    <section className="mt-8 grid gap-4 sm:grid-cols-2">
                        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <p className="text-sm text-slate-500 dark:text-slate-400">Tracked this week</p>
                            <p className="mt-3 text-3xl font-semibold tracking-tight">{duration(total_seconds)}</p>
                        </article>
                        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <p className="text-sm text-slate-500 dark:text-slate-400">Billable time</p>
                            <p className="mt-3 text-3xl font-semibold tracking-tight">{duration(billable_seconds)}</p>
                        </article>
                    </section>

                    <section className="mt-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
                        <h2 className="font-semibold">Daily working hours</h2>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Completed tracked time</p>
                        <div className="mt-7 grid grid-cols-7 gap-3">
                            {week.map(({ date, seconds }) => (
                                <div key={date.toISOString()} className="flex min-w-0 flex-col items-center gap-3">
                                    <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                                        {duration(seconds)}
                                    </span>
                                    <div className="flex h-36 w-full items-end justify-center rounded-xl bg-slate-50 p-1 dark:bg-slate-950">
                                        <div
                                            className="w-full rounded-lg bg-indigo-500 transition-all"
                                            style={{ height: `${Math.max(4, (seconds / maxSeconds) * 100)}%` }}
                                            aria-label={`${date.toLocaleDateString([], { weekday: 'long' })}: ${duration(seconds)}`}
                                        />
                                    </div>
                                    <span className="text-xs text-slate-500 dark:text-slate-400">
                                        {date.toLocaleDateString([], { weekday: 'short' })}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="mt-5 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="border-b border-slate-100 px-6 py-5 dark:border-slate-800">
                            <h2 className="font-semibold">Recent entries</h2>
                        </div>
                        {entries.length ? (
                            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                                {[...entries].reverse().map((entry) => (
                                    <li
                                        key={entry.id}
                                        className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div>
                                            <p className="text-sm font-medium">{entry.description || 'Tracked work'}</p>
                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                {new Date(entry.clocked_in_at).toLocaleString()}
                                            </p>
                                        </div>
                                        <p className="font-mono text-sm tabular-nums">
                                            {duration(entrySeconds(entry))}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                                Track a work session to see your report here.
                            </p>
                        )}
                    </section>
                </div>
            </main>
        </>
    );
}
