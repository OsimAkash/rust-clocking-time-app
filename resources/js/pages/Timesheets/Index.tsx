import { Form, Head, Link } from '@inertiajs/react';

type Entry = {
    id: number;
    clocked_in_at: string;
    clocked_out_at: string | null;
    description: string | null;
    paused_seconds: number;
    timesheet_id: number | null;
};

type Timesheet = {
    id: number;
    user_id: number;
    period_start: string;
    period_end: string;
    status: string;
    submitted_at: string | null;
};

type Props = {
    timesheets: Timesheet[];
    unsubmitted_entries: Entry[];
    can_review: boolean;
};

function duration(entry: Entry) {
    if (!entry.clocked_out_at) return 'Running';
    const seconds = Math.max(
        0,
        Math.floor(
            (new Date(entry.clocked_out_at).getTime() - new Date(entry.clocked_in_at).getTime()) / 1000 -
                entry.paused_seconds,
        ),
    );
    return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
}

export default function Index({ timesheets, unsubmitted_entries, can_review }: Props) {
    return (
        <>
            <Head title="Timesheets" />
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
                            <h1 className="mt-4 text-3xl font-semibold tracking-tight">Timesheets</h1>
                            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                Review and submit your tracked work.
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
                                href="/reports"
                                className="rounded-lg px-3 py-2 hover:bg-white dark:hover:bg-slate-900"
                            >
                                Reports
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

                    <section className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                            <div>
                                <h2 className="font-semibold">Unsubmitted time</h2>
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    {unsubmitted_entries.length} completed{' '}
                                    {unsubmitted_entries.length === 1 ? 'entry' : 'entries'} ready to submit
                                </p>
                            </div>
                            <Form action="/timesheets" method="post">
                                <button
                                    type="submit"
                                    disabled={unsubmitted_entries.length === 0}
                                    className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Submit timesheet
                                </button>
                            </Form>
                        </div>
                        {unsubmitted_entries.length ? (
                            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                                {unsubmitted_entries.map((entry) => (
                                    <li key={entry.id} className="flex items-center justify-between gap-4 px-6 py-4">
                                        <div>
                                            <p className="text-sm font-medium">{entry.description || 'Tracked work'}</p>
                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                {new Date(entry.clocked_in_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <span className="font-mono text-sm tabular-nums">{duration(entry)}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                                All completed entries have been submitted.
                            </p>
                        )}
                    </section>

                    <section className="mt-8">
                        <h2 className="mb-4 text-lg font-semibold">
                            {can_review ? 'Pending approvals' : 'Your submissions'}
                        </h2>
                        {timesheets.length ? (
                            <div className="space-y-4">
                                {timesheets.map((timesheet) => (
                                    <article
                                        key={timesheet.id}
                                        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <div>
                                                <h3 className="font-semibold">
                                                    {can_review
                                                        ? `Timesheet #${timesheet.id} · User ${timesheet.user_id}`
                                                        : `Timesheet #${timesheet.id}`}
                                                </h3>
                                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                                    {new Date(timesheet.period_start).toLocaleDateString()} –{' '}
                                                    {new Date(timesheet.period_end).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium capitalize text-amber-800 dark:bg-amber-400/10 dark:text-amber-300">
                                                {timesheet.status}
                                            </span>
                                        </div>

                                        {can_review && timesheet.status === 'pending' && (
                                            <Form
                                                action={`/timesheets/${timesheet.id}`}
                                                method="patch"
                                                className="mt-5 grid gap-3 sm:grid-cols-[150px_minmax(0,1fr)_auto]"
                                            >
                                                <select
                                                    name="action"
                                                    defaultValue="approved"
                                                    className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                                                >
                                                    <option value="approved">Approve</option>
                                                    <option value="rejected">Reject</option>
                                                </select>
                                                <input
                                                    name="comments"
                                                    placeholder="Optional review note"
                                                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                                                />
                                                <button
                                                    type="submit"
                                                    className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                                                >
                                                    Save review
                                                </button>
                                            </Form>
                                        )}
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <p className="rounded-2xl border border-dashed border-slate-300 px-6 py-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                                No timesheets to show.
                            </p>
                        )}
                    </section>
                </div>
            </main>
        </>
    );
}
