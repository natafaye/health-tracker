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
        <main className="mx-auto mt-8 w-full max-w-sm rounded-2xl bg-white p-6 shadow">
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <h1 className="text-2xl font-semibold">Sign In</h1>
                {error && (
                    <p role="alert" className="text-red-700">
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
                        className="rounded border border-zinc-300 p-2"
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
                        className="rounded border border-zinc-300 p-2"
                    />
                </label>
                <button
                    type="submit"
                    disabled={submitting}
                    className="rounded bg-lime-700 p-2 text-white disabled:opacity-60"
                >
                    {submitting ? "Signing in..." : "Sign In"}
                </button>
            </form>
        </main>
    )
}
