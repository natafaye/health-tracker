import type { SubmitEvent, ReactNode } from "react"
import { Link } from "react-router-dom"
import { COLORS, LOG_TYPE_DATA, type LogType } from "../../shared/logTypes"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons"
import type { ButtonColor } from "../../AddButtons/Button"
import clsx from "clsx"

const backArrowClassNames: Record<ButtonColor, string> = {
    red: "text-red-300 hover:text-red-200",
    yellow: "text-yellow-300 hover:text-yellow-200",
    green: "text-lime-300 hover:text-lime-200",
    blue: "text-cyan-300 hover:text-cyan-200",
    purple: "text-violet-300 hover:text-violet-200",
    gray: "text-zinc-300 hover:text-zinc-100",
}

const buttonTextClassNames: Record<ButtonColor, string> = {
    red: "text-white",
    yellow: "text-zinc-900",
    green: "text-white",
    blue: "text-white",
    purple: "text-white",
    gray: "text-zinc-900",
}

const focusClassNames: Record<ButtonColor, string> = {
    red: "focus-visible:outline-red-400",
    yellow: "focus-visible:outline-yellow-300",
    green: "focus-visible:outline-lime-300",
    blue: "focus-visible:outline-cyan-300",
    purple: "focus-visible:outline-violet-300",
    gray: "focus-visible:outline-zinc-200",
}

type Props = {
    type: LogType
    saving: boolean
    error: string | null
    success: string | null
    onSubmit: (event: SubmitEvent<HTMLFormElement>) => void
    children: ReactNode
}

export default function LogFormLayout({ type, saving, error, success, onSubmit, children }: Props) {
    const color = LOG_TYPE_DATA[type].color

    return (
        <main className="m-6 rounded-2xl text-zinc-100">
            <div className="flex justify-between items-center mb-7 mt-3">
                <h1 className="text-2xl font-semibold">
                    <Link to="/" className={`${backArrowClassNames[color]} me-3 -ms-1`}>
                        <FontAwesomeIcon icon={faArrowLeft} />
                    </Link>
                    Log {LOG_TYPE_DATA[type].label}
                </h1>
                <FontAwesomeIcon icon={LOG_TYPE_DATA[type].icon} className={clsx(backArrowClassNames[color], "text-4xl")}/>
            </div>
            <form onSubmit={onSubmit} className="flex flex-col gap-4">
                {children}
                {error && <p role="alert" className="rounded-lg border border-red-900 bg-red-950/60 p-3 text-red-200">{error}</p>}
                {success && <p role="status" className="rounded-lg border border-lime-900 bg-lime-950/50 p-3 text-lime-200">{success}</p>}
                <button
                    type="submit"
                    disabled={saving}
                    className={`mt-1 rounded-lg bg-linear-to-br ${COLORS[color]} p-2 font-semibold ${buttonTextClassNames[color]} transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 ${focusClassNames[color]} disabled:cursor-not-allowed disabled:opacity-60`}
                >
                    {saving ? "Saving..." : "Save"}
                </button>
            </form>
        </main>
    )
}
