import { Form, Head, Link } from '@inertiajs/react';

type Task = {
    id: number;
    title: string;
    description: string | null;
    priority: string;
    status: string;
    estimated_minutes: number;
};

type Project = {
    id: number;
    name: string;
    description: string | null;
    budget: string;
    estimated_minutes: number;
    status: string;
    tasks: Task[];
};

type Props = {
    projects: Project[];
};

const fieldClass =
    'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950';

export default function Index({ projects }: Props) {
    return (
        <>
            <Head title="Projects" />
            <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 sm:px-8 sm:py-12 dark:bg-slate-950 dark:text-slate-100">
                <div className="mx-auto max-w-6xl">
                    <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <Link
                                href="/"
                                className="text-sm font-semibold tracking-wide text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                            >
                                ← CLOCKWISE
                            </Link>
                            <h1 className="mt-4 text-3xl font-semibold tracking-tight">Projects</h1>
                            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                Organize your work and keep every task moving.
                            </p>
                        </div>
                        <Form action="/logout" method="post">
                            <button
                                type="submit"
                                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
                            >
                                Sign out
                            </button>
                        </Form>
                    </header>
                    <nav className="mt-5 flex gap-2 text-sm">
                        <Link href="/" className="rounded-lg px-3 py-2 hover:bg-white dark:hover:bg-slate-900">
                            Time tracker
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
                        <Link href="/activity" className="rounded-lg px-3 py-2 hover:bg-white dark:hover:bg-slate-900">
                            Activity
                        </Link>
                    </nav>

                    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                        <section className="space-y-5">
                            {projects.length === 0 ? (
                                <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
                                    <h2 className="font-semibold">No projects yet</h2>
                                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                        Create your first project to start organizing tasks and tracking time.
                                    </p>
                                </div>
                            ) : (
                                projects.map((project) => (
                                    <article
                                        key={project.id}
                                        className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
                                    >
                                        <div className="flex flex-col gap-4 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-start sm:justify-between dark:border-slate-800">
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h2 className="text-lg font-semibold">{project.name}</h2>
                                                    <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium capitalize text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300">
                                                        {project.status}
                                                    </span>
                                                </div>
                                                {project.description && (
                                                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                                        {project.description}
                                                    </p>
                                                )}
                                            </div>
                                            <p className="shrink-0 text-sm text-slate-500 dark:text-slate-400">
                                                {project.tasks.length} {project.tasks.length === 1 ? 'task' : 'tasks'}
                                            </p>
                                        </div>

                                        {project.tasks.length > 0 ? (
                                            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                                                {project.tasks.map((task) => (
                                                    <li
                                                        key={task.id}
                                                        className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                                                    >
                                                        <div className="min-w-0">
                                                            <p className="font-medium">{task.title}</p>
                                                            {task.description && (
                                                                <p className="mt-1 truncate text-sm text-slate-500 dark:text-slate-400">
                                                                    {task.description}
                                                                </p>
                                                            )}
                                                            <p className="mt-1 text-xs capitalize text-slate-500 dark:text-slate-400">
                                                                {task.priority} priority ·{' '}
                                                                {Math.floor(task.estimated_minutes / 60)}h{' '}
                                                                {task.estimated_minutes % 60}m estimate
                                                            </p>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <Form action={`/tasks/${task.id}`} method="patch">
                                                                <select
                                                                    aria-label={`Status for ${task.title}`}
                                                                    name="status"
                                                                    defaultValue={task.status}
                                                                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm capitalize dark:border-slate-700 dark:bg-slate-950"
                                                                >
                                                                    <option value="todo">To do</option>
                                                                    <option value="in_progress">In progress</option>
                                                                    <option value="done">Done</option>
                                                                </select>
                                                                <button
                                                                    type="submit"
                                                                    className="ml-2 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
                                                                >
                                                                    Save
                                                                </button>
                                                            </Form>
                                                            <Form action={`/tasks/${task.id}`} method="delete">
                                                                <button
                                                                    type="submit"
                                                                    aria-label={`Delete ${task.title}`}
                                                                    className="rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-400/10"
                                                                >
                                                                    Delete
                                                                </button>
                                                            </Form>
                                                        </div>
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="px-6 py-5 text-sm text-slate-500 dark:text-slate-400">
                                                No tasks in this project yet.
                                            </p>
                                        )}

                                        <Form
                                            action={`/projects/${project.id}/tasks`}
                                            method="post"
                                            className="grid gap-3 border-t border-slate-100 bg-slate-50/70 p-5 sm:grid-cols-[minmax(0,1fr)_140px_130px_auto] dark:border-slate-800 dark:bg-slate-950/40"
                                        >
                                            {({ errors, processing }) => (
                                                <>
                                                    <div>
                                                        <input
                                                            name="title"
                                                            placeholder="Add a task"
                                                            required
                                                            className={fieldClass}
                                                        />
                                                        {errors.title && (
                                                            <p className="mt-1 text-xs text-rose-600">{errors.title}</p>
                                                        )}
                                                    </div>
                                                    <select
                                                        name="priority"
                                                        defaultValue="medium"
                                                        className={fieldClass}
                                                    >
                                                        <option value="low">Low priority</option>
                                                        <option value="medium">Medium priority</option>
                                                        <option value="high">High priority</option>
                                                    </select>
                                                    <input
                                                        name="estimated_minutes"
                                                        type="number"
                                                        min="0"
                                                        step="15"
                                                        placeholder="Estimate (min)"
                                                        defaultValue="0"
                                                        className={fieldClass}
                                                    />
                                                    <button
                                                        type="submit"
                                                        disabled={processing}
                                                        className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                                                    >
                                                        Add task
                                                    </button>
                                                </>
                                            )}
                                        </Form>
                                    </article>
                                ))
                            )}
                        </section>

                        <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <h2 className="font-semibold">Create a project</h2>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Give your work a home.</p>
                            <Form action="/projects" method="post" className="mt-5 space-y-4">
                                {({ errors, processing }) => (
                                    <>
                                        <div>
                                            <label htmlFor="project-name" className="mb-2 block text-sm font-medium">
                                                Project name
                                            </label>
                                            <input id="project-name" name="name" required className={fieldClass} />
                                            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                                        </div>
                                        <div>
                                            <label
                                                htmlFor="project-description"
                                                className="mb-2 block text-sm font-medium"
                                            >
                                                Description
                                            </label>
                                            <textarea
                                                id="project-description"
                                                name="description"
                                                rows={3}
                                                className={fieldClass}
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="project-budget" className="mb-2 block text-sm font-medium">
                                                Budget (BDT)
                                            </label>
                                            <input
                                                id="project-budget"
                                                name="budget"
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                defaultValue="0.00"
                                                className={fieldClass}
                                            />
                                            {errors.budget && (
                                                <p className="mt-1 text-xs text-rose-600">{errors.budget}</p>
                                            )}
                                        </div>
                                        <div>
                                            <label
                                                htmlFor="project-estimate"
                                                className="mb-2 block text-sm font-medium"
                                            >
                                                Estimated minutes
                                            </label>
                                            <input
                                                id="project-estimate"
                                                name="estimated_minutes"
                                                type="number"
                                                min="0"
                                                step="15"
                                                defaultValue="0"
                                                className={fieldClass}
                                            />
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                                        >
                                            {processing ? 'Creating…' : 'Create project'}
                                        </button>
                                    </>
                                )}
                            </Form>
                        </aside>
                    </div>
                </div>
            </main>
        </>
    );
}
