import { useEffect, useRef, useState } from "react"
import { useAuth } from "./useAuth"
import { firebaseConfigError } from "./firebase"
import { LOG_TITLES, LOG_TYPES, type LogType } from "./logTypes"
import { localDateValue } from "./log-forms/formUtils"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faAngleLeft, faAngleRight, faCaretLeft } from "@fortawesome/free-solid-svg-icons"

type LogEntry = {
    id: string
    type: LogType
    date: Date | null
    allDay: boolean
    data: Record<string, unknown>
}

type LoadResult = {
    requestKey: string
    logs: LogEntry[]
    error: string | null
}

const LOG_ICONS: Record<LogType, string> = {
    sleep: "🌙",
    food: "🍽️",
    hydration: "💧",
    exercise: "🏃",
    steps: "👟",
    mood: "😊",
    energy: "⚡",
    weight: "⚖️",
    stool: "🌿",
    period: "🌸",
    event: "📌",
}

const LOG_COLORS: Record<LogType, string> = {
    sleep: "border-indigo-200 bg-indigo-50 text-indigo-950",
    food: "border-orange-200 bg-orange-50 text-orange-950",
    hydration: "border-sky-200 bg-sky-50 text-sky-950",
    exercise: "border-emerald-200 bg-emerald-50 text-emerald-950",
    steps: "border-teal-200 bg-teal-50 text-teal-950",
    mood: "border-pink-200 bg-pink-50 text-pink-950",
    energy: "border-amber-200 bg-amber-50 text-amber-950",
    weight: "border-violet-200 bg-violet-50 text-violet-950",
    stool: "border-lime-200 bg-lime-50 text-lime-950",
    period: "border-rose-200 bg-rose-50 text-rose-950",
    event: "border-cyan-200 bg-cyan-50 text-cyan-950",
}

function localDateKey(date: Date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
}

function dateFromKey(key: string) {
    const [year, month, day] = key.split("-").map(Number)
    return new Date(year, month - 1, day)
}

function dateForEntry(value: unknown) {
    if (value instanceof Date) {
        return value
    }
    if (typeof value === "string") {
        const [year, month, day] = value.split("-").map(Number)
        if (year && month && day) {
            return new Date(year, month - 1, day)
        }
    }
    if (value && typeof value === "object" && "toDate" in value && typeof value.toDate === "function") {
        const date = value.toDate()
        return date instanceof Date ? date : null
    }
    return null
}

function entryTimeField(type: LogType) {
    if (type === "sleep") {
        return "endAt"
    }
    return type === "steps" || type === "period" ? "date" : "dateTime"
}

function detailsForEntry(type: LogType, data: Record<string, unknown>) {
    const text = (key: string) => typeof data[key] === "string" ? data[key] as string : null
    const number = (key: string) => typeof data[key] === "number" ? data[key] as number : null

    switch (type) {
        case "sleep": {
            const hours = number("hours")
            return hours === null ? null : `${hours} hours`
        }
        case "food": {
            const foods = data.foods
            return Array.isArray(foods) ? foods.filter(food => typeof food === "string").join(", ") : null
        }
        case "hydration": {
            const cups = number("cups")
            return cups === null ? null : `${cups} ${cups === 1 ? "cup" : "cups"}`
        }
        case "exercise": {
            const exerciseType = text("exerciseType")
            const minutes = number("durationMinutes")
            return [exerciseType, minutes === null ? null : `${minutes} min`].filter(Boolean).join(" · ") || null
        }
        case "steps": {
            const steps = number("steps")
            return steps === null ? null : `${steps.toLocaleString()} steps`
        }
        case "mood":
        case "energy": {
            const value = number("value")
            return value === null ? null : `${value} / 5`
        }
        case "weight": {
            const pounds = number("pounds")
            return pounds === null ? null : `${pounds} lb`
        }
        case "stool":
        case "event":
            return text("notes")
    }
}

function formatSelectedDay(dateKey: string, today: string) {
    if (dateKey === today) {
        return "Today"
    }
    const yesterday = new Date(dateFromKey(today))
    yesterday.setDate(yesterday.getDate() - 1)
    if (dateKey === localDateKey(yesterday)) {
        return "Yesterday"
    }
    return dateFromKey(dateKey).toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
    })
}

export default function DailyLogs() {
    const { user } = useAuth()
    const today = localDateValue()
    const [selectedDay, setSelectedDay] = useState(today)
    const [retryToken, setRetryToken] = useState(0)
    const [result, setResult] = useState<LoadResult>({ requestKey: "", logs: [], error: null })
    const touchStartX = useRef<number | null>(null)
    const requestKey = `${user?.uid ?? "signed-out"}:${selectedDay}:${retryToken}`

    useEffect(() => {
        let cancelled = false

        async function loadDay() {
            try {
                if (!user) {
                    throw new Error("Sign in to view your health logs.")
                }

                const [{ collection, getDocs, query, Timestamp, where }, { db }] = await Promise.all([
                    import("firebase/firestore"),
                    import("./firestore"),
                ])
                if (!db) {
                    throw new Error(firebaseConfigError ?? "Firebase is not available.")
                }

                const start = dateFromKey(selectedDay)
                const end = new Date(start)
                end.setDate(end.getDate() + 1)

                const logsByType = await Promise.all(LOG_TYPES.map(async type => {
                    const logsCollection = collection(db, "users", user.uid, `${type}_logs`)
                    const timeField = entryTimeField(type)
                    const logsQuery = type === "steps" || type === "period"
                        ? query(logsCollection, where("date", "==", selectedDay))
                        : query(
                            logsCollection,
                            where(timeField, ">=", Timestamp.fromDate(start)),
                            where(timeField, "<", Timestamp.fromDate(end)),
                        )
                    const snapshot = await getDocs(logsQuery)
                    return snapshot.docs.map(document => {
                        const data = document.data()
                        return {
                            id: document.id,
                            type,
                            date: dateForEntry(data[timeField]),
                            allDay: timeField === "date",
                            data,
                        } satisfies LogEntry
                    })
                }))

                if (!cancelled) {
                    setResult({
                        requestKey,
                        logs: logsByType.flat().sort((left, right) => (left.date?.getTime() ?? 0) - (right.date?.getTime() ?? 0)),
                        error: null,
                    })
                }
            } catch (loadError) {
                if (!cancelled) {
                    setResult({
                        requestKey,
                        logs: [],
                        error: loadError instanceof Error ? loadError.message : "Could not load health logs.",
                    })
                }
            }
        }

        void loadDay()
        return () => {
            cancelled = true
        }
    }, [requestKey, selectedDay, user])

    function moveDay(amount: number) {
        setSelectedDay(current => {
            const next = dateFromKey(current)
            next.setDate(next.getDate() + amount)
            const nextKey = localDateKey(next)
            return nextKey > today ? current : nextKey
        })
    }

    function handleTouchStart(event: React.TouchEvent<HTMLElement>) {
        touchStartX.current = event.changedTouches[0]?.clientX ?? null
    }

    function handleTouchEnd(event: React.TouchEvent<HTMLElement>) {
        const startX = touchStartX.current
        const endX = event.changedTouches[0]?.clientX
        touchStartX.current = null
        if (startX === null || endX === undefined) {
            return
        }
        const distance = endX - startX
        if (Math.abs(distance) < 60) {
            return
        }
        moveDay(distance < 0 ? 1 : -1)
    }

    const isCurrentDay = selectedDay === today
    const isLoading = result.requestKey !== requestKey

    return (
        <section
            className="mx-3 mb-8 overflow-hidden rounded-2xl bg-zinc-100 shadow-lg"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            <div className="flex items-center justify-between gap-3 bg-linear-to-r from-cyan-900 to-indigo-900 px-4 py-4 text-white sm:px-6">
                <button
                    aria-label="Show previous day"
                    onClick={() => moveDay(-1)}
                    className="grid size-10 shrink-0 place-items-center rounded-full bg-white/15 text-2xl transition hover:bg-white/25"
                >
                    <FontAwesomeIcon icon={faAngleLeft}/>
                </button>
                <div className="text-center">
                    <h2 className="font-bold text-xl sm:text-2xl">{formatSelectedDay(selectedDay, today)}</h2>
                    <p>{dateFromKey(selectedDay).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}</p>
                </div>
                <button
                    aria-label="Show next day"
                    onClick={() => moveDay(1)}
                    disabled={isCurrentDay}
                    className="grid size-10 shrink-0 place-items-center rounded-full bg-white/15 text-2xl transition hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-30"
                >
                    <FontAwesomeIcon icon={faAngleRight}/>
                </button>
            </div>

            <div className="px-4 py-5 sm:px-6" aria-live="polite">
                {isLoading ? (
                    <p className="py-8 text-center text-zinc-600">Loading...</p>
                ) : result.error ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-center text-red-800">
                        <p role="alert">{result.error}</p>
                        <button type="button" onClick={() => setRetryToken(value => value + 1)} className="mt-3 rounded-full bg-red-800 px-4 py-2 text-sm font-semibold text-white">
                            Try again
                        </button>
                    </div>
                ) : result.logs.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-cyan-200 bg-white/70 px-4 py-8 text-center">
                        <p className="mt-2 font-semibold text-zinc-800">A fresh page for this day</p>
                        <p className="mt-1 text-sm text-zinc-600">Your health logs will appear here as you add them.</p>
                    </div>
                ) : (
                    <>

                        <ol className="space-y-3">
                            {result.logs.map(log => (
                                <li key={`${log.type}-${log.id}`} className={`flex items-start gap-3 rounded-2xl border p-3 shadow-sm sm:gap-4 sm:p-4 ${LOG_COLORS[log.type]}`}>
                                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/80 text-2xl shadow-sm" aria-hidden="true">
                                        {LOG_ICONS[log.type]}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                                            <h3 className="font-bold">{LOG_TITLES[log.type]}</h3>
                                            <time className="text-xs font-medium opacity-70">
                                                {log.allDay ? "All day" : log.date?.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) ?? ""}
                                            </time>
                                        </div>
                                        {detailsForEntry(log.type, log.data) && (
                                            <p className="mt-1 break-words text-sm opacity-85">{detailsForEntry(log.type, log.data)}</p>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </>
                )}
            </div>
        </section>
    )
}
