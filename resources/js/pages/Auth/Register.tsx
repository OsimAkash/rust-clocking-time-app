import { Form, Head, Link } from '@inertiajs/react';

export default function Register() {
    return (
        <>
            <Head title="Create account" />
            <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-12 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
                <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-900/5 sm:p-10 dark:border-slate-800 dark:bg-slate-900">
                    <Link href="/login" className="inline-flex items-center gap-3">
                        <span className="flex size-11 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-bold text-white">
                            C
                        </span>
                        <span className="text-sm font-bold tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
                            CLOCKWISE
                        </span>
                    </Link>

                    <h1 className="mt-8 text-3xl font-semibold tracking-tight">Create your account</h1>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        Start tracking your workday with clarity.
                    </p>

                    <Form action="/register" method="post" className="mt-8 space-y-5">
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label htmlFor="name" className="mb-2 block text-sm font-medium">
                                        Full name
                                    </label>
                                    <input
                                        id="name"
                                        name="name"
                                        type="text"
                                        autoComplete="name"
                                        required
                                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950"
                                    />
                                    {errors.name && <p className="mt-2 text-sm text-rose-600">{errors.name}</p>}
                                </div>

                                <div>
                                    <label htmlFor="email" className="mb-2 block text-sm font-medium">
                                        Email address
                                    </label>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        required
                                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950"
                                    />
                                    {errors.email && <p className="mt-2 text-sm text-rose-600">{errors.email}</p>}
                                </div>

                                <div>
                                    <label htmlFor="password" className="mb-2 block text-sm font-medium">
                                        Password
                                    </label>
                                    <input
                                        id="password"
                                        name="password"
                                        type="password"
                                        autoComplete="new-password"
                                        required
                                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950"
                                    />
                                    {errors.password && <p className="mt-2 text-sm text-rose-600">{errors.password}</p>}
                                </div>

                                <div>
                                    <label htmlFor="password_confirmation" className="mb-2 block text-sm font-medium">
                                        Confirm password
                                    </label>
                                    <input
                                        id="password_confirmation"
                                        name="password_confirmation"
                                        type="password"
                                        autoComplete="new-password"
                                        required
                                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-wait disabled:opacity-60"
                                >
                                    {processing ? 'Creating account…' : 'Create account'}
                                </button>
                            </>
                        )}
                    </Form>

                    <p className="mt-7 text-center text-sm text-slate-500 dark:text-slate-400">
                        Already have an account?{' '}
                        <Link
                            href="/login"
                            className="font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                        >
                            Sign in
                        </Link>
                    </p>
                </section>
            </main>
        </>
    );
}
