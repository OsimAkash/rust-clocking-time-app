import { Head, Link } from '@inertiajs/react';

type ActivityLog = {
    id: number;
    user_id: number | null;
    action: string;
    subject_type: string;
    subject_id: number | null;
    description: string | null;
    created_at: string;
};

export default function Index({ logs }: { logs: ActivityLog[] }) {
    return (
        <>
            <Head title="Activity log" />
            <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 sm:px-8 sm:py-12 dark:bg-slate-950 dark:text-slate-100">
                <div className="mx-auto max-w-4xl">
                    <Link href="/" className="text-sm font-semibold tracking-wide text-indigo-600 dark:text-indigo-400">
                        ← CLOCKWISE
                    </Link>
                    <header className="mt-4">
                        <h1 className="text-3xl font-semibold tracking-tight">Activity log</h1>
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                            A recent record of actions in CLOCKWISE.
                        </p>
                    </header>
                    <nav className="mt-5 flex flex-wrap gap-2 text-sm">
                        <Link href="/projects" className="rounded-lg px-3 py-2 hover:bg-white dark:hover:bg-slate-900">
                            Projects
                        </Link>
                        <Link
                            href="/timesheets"
                            className="rounded-lg px-3 py-2 hover:bg-white dark:hover:bg-slate-900"
                        >
                            Timesheets
                        </Link>
                        <Link href="/reports" className="rounded-lg px-3 py-2 hover:bg-white dark:hover:bg-slate-900">
                            Reports
                        </Link>
                        <Link
                            href="/notifications"
                            className="rounded-lg px-3 py-2 hover:bg-white dark:hover:bg-slate-900"
                        >
                            Notifications
                        </Link>
                    </nav>
                    <section className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        {logs.length ? (
                            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                                {logs.map((log) => (
                                    <li key={log.id} className="px-6 py-5">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <p className="font-medium">
                                                {log.action.replaceAll('_', ' ')}
                                                {log.subject_id && ` · ${log.subject_type} #${log.subject_id}`}
                                            </p>
                                            <time className="text-xs text-slate-500 dark:text-slate-400">
                                                {new Date(log.created_at).toLocaleString()}
                                            </time>
                                        </div>
                                        {log.description && (
                                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                                {log.description}
                                            </p>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                                No activity has been recorded yet.
                            </p>
                        )}
                    </section>
                </div>
            </main>
        </>
    );
}
