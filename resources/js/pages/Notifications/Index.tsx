import { Form, Head, Link } from '@inertiajs/react';

type Notification = {
    id: number;
    title: string;
    message: string;
    read_at: string | null;
    created_at: string;
};

export default function Index({ notifications }: { notifications: Notification[] }) {
    return (
        <>
            <Head title="Notifications" />
            <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 sm:px-8 sm:py-12 dark:bg-slate-950 dark:text-slate-100">
                <div className="mx-auto max-w-4xl">
                    <Link href="/" className="text-sm font-semibold tracking-wide text-indigo-600 dark:text-indigo-400">
                        ← CLOCKWISE
                    </Link>
                    <header className="mt-4">
                        <h1 className="text-3xl font-semibold tracking-tight">Notifications</h1>
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                            Important updates about your timesheets and tracked work.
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
                        <Link href="/activity" className="rounded-lg px-3 py-2 hover:bg-white dark:hover:bg-slate-900">
                            Activity
                        </Link>
                    </nav>
                    <section className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        {notifications.length ? (
                            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                                {notifications.map((notification) => (
                                    <li
                                        key={notification.id}
                                        className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h2 className="font-semibold">{notification.title}</h2>
                                                {!notification.read_at && (
                                                    <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-400/10 dark:text-indigo-300">
                                                        New
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                                                {notification.message}
                                            </p>
                                            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                                                {new Date(notification.created_at).toLocaleString()}
                                            </p>
                                        </div>
                                        {!notification.read_at && (
                                            <Form action={`/notifications/${notification.id}`} method="patch">
                                                <button
                                                    type="submit"
                                                    className="shrink-0 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                                                >
                                                    Mark as read
                                                </button>
                                            </Form>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                                You’re all caught up. New updates will appear here.
                            </p>
                        )}
                    </section>
                </div>
            </main>
        </>
    );
}
