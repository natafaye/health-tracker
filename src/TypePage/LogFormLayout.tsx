import type { SubmitEvent, ReactNode } from "react"
import { Link } from "react-router-dom"
import { LOG_TYPE_DATA, type LogType } from "../shared/logTypes"

type Props = {
    type: LogType
    saving: boolean
    error: string | null
    success: string | null
    onSubmit: (event: SubmitEvent<HTMLFormElement>) => void
    children: ReactNode
}

export default function LogFormLayout({ type, saving, error, success, onSubmit, children }: Props) {
    return (
        <main className="mx-auto my-6 w-full max-w-lg rounded-2xl bg-white p-6 shadow">
            <Link to="/" className="text-cyan-900 underline">Back to dashboard</Link>
            <h1 className="mb-4 mt-3 text-2xl font-semibold">Log {LOG_TYPE_DATA[type].label}</h1>
            <form onSubmit={onSubmit} className="flex flex-col gap-4">
                {children}
                {error && <p role="alert" className="text-red-700">{error}</p>}
                {success && <p role="status" className="text-green-700">{success}</p>}
                <button
                    type="submit"
                    disabled={saving}
                    className="rounded bg-lime-700 p-2 text-white disabled:opacity-60"
                >
                    {saving ? "Saving..." : "Save log"}
                </button>
            </form>
        </main>
    )
}
