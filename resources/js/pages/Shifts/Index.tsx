import { Form, Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

type Shift = {
    id: number;
    clocked_in_at: string;
    clocked_out_at: string | null;
    paused_at: string | null;
    paused_seconds: number;
    status: string;
    task_id: number | null;
    description: string | null;
};

type Task = {
    id: number;
    title: string;
};

type Project = {
    id: number;
    name: string;
    tasks: Task[];
};

type Props = {
    shifts: Shift[];
    active_shift: Shift | null;
    completed_seconds: number;
    projects: Project[];
};

function formatDuration(value: number) {
    const seconds = Math.max(0, Math.floor(value));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return [hours, minutes, secs].map((part) => String(part).padStart(2, '0')).join(':');
}

function formatTime(value: string) {
    return new Date(value).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function Index({ shifts, active_shift, completed_seconds, projects }: Props) {
    const [now, setNow] = useState(Date.now());
    const [busy, setBusy] = useState(false);
    const [selectedTaskId, setSelectedTaskId] = useState('');
    const [description, setDescription] = useState('');

    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(timer);
    }, []);

    const elapsed = active_shift
        ? Math.max(
              0,
              Math.floor(
                  ((active_shift.status === 'paused' && active_shift.paused_at
                      ? new Date(active_shift.paused_at).getTime()
                      : now) -
                      new Date(active_shift.clocked_in_at).getTime()) /
                      1000 -
                      active_shift.paused_seconds,
              ),
          )
        : 0;
    const totalSeconds = completed_seconds + elapsed;
    const dateLabel = new Date(now).toLocaleDateString([], {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    });

    function clock(url: string, data: Record<string, string | null> = {}) {
        setBusy(true);
        router.post(url, data, { preserveScroll: true, onFinish: () => setBusy(false) });
    }

    const activeTask = active_shift
        ? projects.flatMap((project) => project.tasks).find((task) => task.id === active_shift.task_id)
        : undefined;

    return (
        <>
            <Head title="Time Clock" />

            <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
                <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-8 sm:px-8 sm:py-12">
                    <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-4">
                            <span className="flex size-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20">
                                <svg
                                    aria-hidden="true"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    className="size-6"
                                >
                                    <circle cx="12" cy="12" r="8.5" />
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 7v5l3 2" />
                                </svg>
                            </span>
                            <div>
                                <p className="text-sm font-semibold tracking-wide text-indigo-600 dark:text-indigo-400">
                                    CLOCKWISE
                                </p>
                                <h1 className="mt-0.5 text-2xl font-semibold tracking-tight sm:text-3xl">
                                    Time tracking
                                </h1>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                            <p className="text-sm text-slate-500 dark:text-slate-400">{dateLabel}</p>
                            <span
                                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium ${
                                    active_shift
                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300'
                                        : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                }`}
                            >
                                <span
                                    className={`size-2 rounded-full ${
                                        active_shift ? 'bg-emerald-500' : 'bg-slate-400'
                                    }`}
                                />
                                {active_shift ? 'On the clock' : 'Clocked out'}
                            </span>
                            <Link
                                href="/projects"
                                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
                            >
                                Projects
                            </Link>
                            <Link
                                href="/timesheets"
                                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
                            >
                                Timesheets
                            </Link>
                            <Link
                                href="/reports"
                                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
                            >
                                Reports
                            </Link>
                            <Link
                                href="/notifications"
                                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
                            >
                                Notifications
                            </Link>
                            <Link
                                href="/activity"
                                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
                            >
                                Activity
                            </Link>
                            <Form action="/logout" method="post">
                                <button
                                    type="submit"
                                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
                                >
                                    Sign out
                                </button>
                            </Form>
                        </div>
                    </header>

                    <section className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
                        <div className="relative flex min-h-72 flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-700 to-violet-800 p-7 text-white shadow-xl shadow-indigo-900/10 sm:p-9">
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -right-20 -top-28 size-80 rounded-full border-[40px] border-white/5"
                            />
                            <div className="relative">
                                <p className="text-sm font-medium text-indigo-100">
                                    {active_shift
                                        ? active_shift.status === 'paused'
                                            ? 'TIMER PAUSED'
                                            : 'CURRENT TASK'
                                        : 'READY WHEN YOU ARE'}
                                </p>
                                <p className="mt-5 font-mono text-5xl font-semibold tracking-tight tabular-nums sm:text-6xl">
                                    {formatDuration(totalSeconds)}
                                </p>
                                <p className="mt-3 text-sm text-indigo-100">
                                    {active_shift
                                        ? `${activeTask?.title ?? 'Focus time'} · started at ${formatTime(active_shift.clocked_in_at)}`
                                        : 'Your time adds up as you work.'}
                                </p>
                            </div>

                            <div className="relative mt-8">
                                {active_shift ? (
                                    <div className="flex flex-wrap gap-3">
                                        <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() =>
                                                clock(
                                                    active_shift.status === 'paused'
                                                        ? '/clock-resumes'
                                                        : '/clock-pauses',
                                                )
                                            }
                                            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50 disabled:cursor-wait disabled:opacity-60"
                                        >
                                            {active_shift.status === 'paused' ? 'Resume' : 'Pause'}
                                        </button>
                                        <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() => clock('/clock-outs')}
                                            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/40 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10 disabled:cursor-wait disabled:opacity-60"
                                        >
                                            Stop timer
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-3 sm:flex-row">
                                        <select
                                            aria-label="Choose a task"
                                            value={selectedTaskId}
                                            onChange={(event) => setSelectedTaskId(event.target.value)}
                                            className="min-h-12 min-w-48 rounded-xl border border-white/30 bg-indigo-800/40 px-4 py-3 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-white"
                                        >
                                            <option value="" className="text-slate-900">
                                                Focus time (no task)
                                            </option>
                                            {projects.map((project) => (
                                                <optgroup
                                                    key={project.id}
                                                    label={project.name}
                                                    className="text-slate-900"
                                                >
                                                    {project.tasks.map((task) => (
                                                        <option
                                                            key={task.id}
                                                            value={task.id}
                                                            className="text-slate-900"
                                                        >
                                                            {task.title}
                                                        </option>
                                                    ))}
                                                </optgroup>
                                            ))}
                                        </select>
                                        <input
                                            aria-label="What are you working on?"
                                            value={description}
                                            onChange={(event) => setDescription(event.target.value)}
                                            placeholder="What are you working on?"
                                            className="min-h-12 min-w-48 rounded-xl border border-white/30 bg-indigo-800/40 px-4 py-3 text-sm text-white outline-none placeholder:text-indigo-200 focus-visible:ring-2 focus-visible:ring-white"
                                        />
                                        <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() =>
                                                clock('/clock-ins', {
                                                    task_id: selectedTaskId || null,
                                                    description: description || null,
                                                })
                                            }
                                            className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50 disabled:cursor-wait disabled:opacity-60"
                                        >
                                            Start timer
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
                            <article className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                            Total worked today
                                        </p>
                                        <p className="mt-3 font-mono text-3xl font-semibold tracking-tight tabular-nums">
                                            {formatDuration(totalSeconds)}
                                        </p>
                                    </div>
                                    <span className="flex size-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-300">
                                        <svg
                                            aria-hidden="true"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.7"
                                            className="size-5"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M4 19V5m0 14h16M8 15v-4m4 4V7m4 8v-6"
                                            />
                                        </svg>
                                    </span>
                                </div>
                                <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
                                    Across {shifts.length} {shifts.length === 1 ? 'shift' : 'shifts'} today
                                </p>
                            </article>

                            <article className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
                                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                    {active_shift ? 'Your session' : 'Next up'}
                                </p>
                                <div className="mt-4 flex items-center gap-3">
                                    <span
                                        className={`size-2.5 rounded-full ${
                                            active_shift ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
                                        }`}
                                    />
                                    <p className="text-lg font-semibold">
                                        {active_shift
                                            ? active_shift.status === 'paused'
                                                ? 'Paused'
                                                : 'In progress'
                                            : 'Start a shift'}
                                    </p>
                                </div>
                                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                    {active_shift
                                        ? `Clocked in at ${formatTime(active_shift.clocked_in_at)}`
                                        : 'Clock in when you’re ready to begin.'}
                                </p>
                            </article>
                        </div>
                    </section>

                    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex flex-col gap-1 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 dark:border-slate-800">
                            <div>
                                <h2 className="font-semibold">Today&apos;s activity</h2>
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    A record of your work sessions
                                </p>
                            </div>
                            <span className="mt-2 w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 sm:mt-0 dark:bg-slate-800 dark:text-slate-300">
                                {shifts.length} {shifts.length === 1 ? 'shift' : 'shifts'}
                            </span>
                        </div>

                        {shifts.length === 0 ? (
                            <div className="flex flex-col items-center px-6 py-12 text-center">
                                <span className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                                    <svg
                                        aria-hidden="true"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                        className="size-6"
                                    >
                                        <circle cx="12" cy="12" r="8.5" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 7v5l3 2" />
                                    </svg>
                                </span>
                                <p className="mt-4 font-medium">No shifts yet today</p>
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    Clock in to start tracking your work.
                                </p>
                            </div>
                        ) : (
                            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                                {shifts.map((shift) => (
                                    <li
                                        key={shift.id}
                                        className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8"
                                    >
                                        <div className="flex items-center gap-4">
                                            <span
                                                className={`size-2.5 shrink-0 rounded-full ${
                                                    shift.clocked_out_at
                                                        ? 'bg-slate-300 dark:bg-slate-600'
                                                        : 'bg-emerald-500'
                                                }`}
                                            />
                                            <div>
                                                <p className="text-sm font-medium">
                                                    {formatTime(shift.clocked_in_at)}
                                                    <span className="mx-2 text-slate-400">→</span>
                                                    {shift.clocked_out_at
                                                        ? formatTime(shift.clocked_out_at)
                                                        : 'In progress'}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                    {shift.clocked_out_at
                                                        ? shift.description || 'Completed shift'
                                                        : shift.status === 'paused'
                                                          ? 'Paused'
                                                          : 'Current shift'}
                                                </p>
                                            </div>
                                        </div>
                                        <p className="pl-6 font-mono text-sm font-medium tabular-nums text-slate-600 sm:pl-0 dark:text-slate-300">
                                            {formatDuration(
                                                shift.clocked_out_at
                                                    ? (new Date(shift.clocked_out_at).getTime() -
                                                          new Date(shift.clocked_in_at).getTime()) /
                                                          1000 -
                                                          shift.paused_seconds
                                                    : elapsed,
                                            )}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <footer className="pb-2 text-center text-xs text-slate-400 dark:text-slate-500">
                        Keep your day in focus.
                    </footer>
                </main>
            </div>
        </>
    );
}
