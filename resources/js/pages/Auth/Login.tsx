import { Form, Head, Link } from '@inertiajs/react';

export default function Login() {
    return (
        <>
            <Head title="Sign in" />
            <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-12 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
                <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-900/5 sm:p-10 dark:border-slate-800 dark:bg-slate-900">
                    <Link href="/" className="inline-flex items-center gap-3">
                        <span className="flex size-11 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-bold text-white">
                            C
                        </span>
                        <span className="text-sm font-bold tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
                            CLOCKWISE
                        </span>
                    </Link>

                    <h1 className="mt-8 text-3xl font-semibold tracking-tight">Welcome back</h1>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        Sign in to pick up where you left off.
                    </p>

                    <Form action="/login" method="post" className="mt-8 space-y-5">
                        {({ errors, processing }) => (
                            <>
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
                                        autoComplete="current-password"
                                        required
                                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-950"
                                    />
                                    {errors.password && <p className="mt-2 text-sm text-rose-600">{errors.password}</p>}
                                </div>

                                <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                                    <input
                                        name="remember"
                                        type="checkbox"
                                        value="true"
                                        className="size-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    Remember me
                                </label>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-wait disabled:opacity-60"
                                >
                                    {processing ? 'Signing in…' : 'Sign in'}
                                </button>
                            </>
                        )}
                    </Form>

                    <p className="mt-7 text-center text-sm text-slate-500 dark:text-slate-400">
                        New to Clockwise?{' '}
                        <Link
                            href="/register"
                            className="font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                        >
                            Create an account
                        </Link>
                    </p>
                </section>
            </main>
        </>
    );
}
