import type { User } from "firebase/auth"
import { useEffect, useState } from "react"
import { firebaseConfigError } from "../shared/firebase"
import { LOG_TYPES, type LogType } from "../shared/logTypes"

type LoadProps = {
    requestKey: string
    selectedDay: string
    user: User | null
}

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

export function dateFromKey(key: string) {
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
    return type === "steps" || type === "active" || type === "period" ? "date" : "dateTime"
}

export const useDayLogs = ({ requestKey, selectedDay, user }: LoadProps): LoadResult => {
    const [results, setResults] = useState<LoadResult>({ requestKey: "", logs: [], error: null })
    useEffect(() => {
        let cancelled = false

        async function loadDay() {
            try {
                if (!user) {
                    throw new Error("Sign in to view your health logs.")
                }

                const [{ collection, getDocs, query, Timestamp, where }, { db }] = await Promise.all([
                    import("firebase/firestore"),
                    import("../shared/firestore"),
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
                    const logsQuery = type === "steps" || type === "active" || type === "period"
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
                    setResults({
                        requestKey,
                        logs: logsByType.flat().sort((left, right) => (left.date?.getTime() ?? 0) - (right.date?.getTime() ?? 0)),
                        error: null,
                    })
                }
            } catch (loadError) {
                if (!cancelled) {
                    setResults({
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

    return results
}