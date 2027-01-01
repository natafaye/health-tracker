import { useState, type FormEvent } from "react"
import { Navigate } from "react-router-dom"
import { useAuth } from "./useAuth"

export default function Login() {
    const { user, loading, error, signIn, clearError } = useAuth()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [submitting, setSubmitting] = useState(false)
    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setSubmitting(true)
        await signIn(email, password)
        setSubmitting(false)
    }

    if (loading) {
        return <p className="p-4">Checking sign-in status...</p>
    }

    if (user) {
        return <Navigate to="/" replace />
    }

    return (
        <main className="mx-auto mt-8 w-full max-w-sm rounded-2xl border border-zinc-700 bg-linear-to-br from-zinc-800 via-zinc-800 to-zinc-900 p-6 text-zinc-100 shadow-xl">
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <h1 className="text-2xl font-semibold">Sign In</h1>
                {error && (
                    <p role="alert" className="rounded-lg border border-red-900 bg-red-950/60 p-3 text-red-200">
                        {error}
                    </p>
                )}
                <label className="flex flex-col gap-1">
                    Email
                    <input
                        type="email"
                        autoComplete="username"
                        value={email}
                        onChange={event => setEmail(event.target.value)}
                        onInput={clearError}
                        required
                        className="rounded-lg border border-zinc-600 bg-zinc-900 p-2 text-zinc-100 scheme-dark placeholder:text-zinc-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
                    />
                </label>
                <label className="flex flex-col gap-1">
                    Password
                    <input
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={event => setPassword(event.target.value)}
                        onInput={clearError}
                        required
                        className="rounded-lg border border-zinc-600 bg-zinc-900 p-2 text-zinc-100 scheme-dark placeholder:text-zinc-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
                    />
                </label>
                <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-lg bg-linear-to-r from-lime-700 to-green-800 p-2 font-semibold text-white shadow transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {submitting ? "Signing in..." : "Sign In"}
                </button>
            </form>
        </main>
    )
}
