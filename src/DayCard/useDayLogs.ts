import type { User } from "firebase/auth"
import { useEffect, useState } from "react"
import { firebaseConfigError } from "../shared/firebase"
import { LOG_TYPES, type LogType } from "../shared/logTypes"

type LoadProps = {
    requestKey: string
    selectedDay: string
    user: User | null
}

export type DayLog = {
    id: string
    type: LogType
    date: Date | null
    createdAt: Date | null
    allDay: boolean
    data: Record<string, unknown>
}

type LoadResult = {
    requestKey: string
    logs: DayLog[]
    periodStartDate: string | null
    error: string | null
}

function dateOrdinal(dateKey: string) {
    const [year, month, day] = dateKey.split("-").map(Number)
    if (!year || !month || !day) {
        return Number.NaN
    }
    return Date.UTC(year, month - 1, day) / 86_400_000
}

function mostRecentPeriodStartDate(periodDates: string[]) {
    const sortedDates = [...new Set(periodDates)]
        .filter(date => Number.isFinite(dateOrdinal(date)))
        .sort((left, right) => right.localeCompare(left))
    let startDate = sortedDates[0]
    if (!startDate) {
        return null
    }

    let previousOrdinal = dateOrdinal(startDate)
    for (const date of sortedDates.slice(1)) {
        const ordinal = dateOrdinal(date)
        if (previousOrdinal - ordinal !== 1) {
            break
        }
        startDate = date
        previousOrdinal = ordinal
    }
    return startDate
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
        return "endDateTime"
    }
    return type === "steps" || type === "active" || type === "period" ? "date" : "dateTime"
}

export const useDayLogs = ({ requestKey, selectedDay, user }: LoadProps): LoadResult => {
    const [results, setResults] = useState<LoadResult>({ requestKey: "", logs: [], periodStartDate: null, error: null })
    useEffect(() => {
        let cancelled = false

        async function loadDay() {
            try {
                if (!user) {
                    throw new Error("Sign in to view your health logs.")
                }

                const [{ collection, getDocs, orderBy, query, Timestamp, where }, { db }] = await Promise.all([
                    import("firebase/firestore"),
                    import("../shared/firestore"),
                ])
                if (!db) {
                    throw new Error(firebaseConfigError ?? "Firebase is not available.")
                }

                const start = dateFromKey(selectedDay)
                const end = new Date(start)
                end.setDate(end.getDate() + 1)
                const nextDayEnd = new Date(end)
                nextDayEnd.setDate(nextDayEnd.getDate() + 1)

                const [logsByType, periodSnapshot] = await Promise.all([
                    Promise.all(LOG_TYPES.map(async type => {
                        const logsCollection = collection(db, "users", user.uid, `${type}_logs`)
                        const timeField = entryTimeField(type)
                        if (type === "sleep") {
                            const [endingLogs, legacyEndingLogs, startingLogs] = await Promise.all([
                                getDocs(query(
                                    logsCollection,
                                    where(timeField, ">=", Timestamp.fromDate(start)),
                                    where(timeField, "<", Timestamp.fromDate(nextDayEnd)),
                                )),
                                getDocs(query(
                                    logsCollection,
                                    where("endAt", ">=", Timestamp.fromDate(start)),
                                    where("endAt", "<", Timestamp.fromDate(nextDayEnd)),
                                )),
                                getDocs(query(
                                    logsCollection,
                                    where("startAt", ">=", Timestamp.fromDate(start)),
                                    where("startAt", "<", Timestamp.fromDate(end)),
                                )),
                            ])
                            const sleepDocuments = new Map([
                                ...endingLogs.docs,
                                ...legacyEndingLogs.docs,
                                ...startingLogs.docs,
                            ].map(document => [document.id, document]))

                            return [...sleepDocuments.values()].flatMap(document => {
                                const data = document.data()
                                const endAt = dateForEntry(data[timeField]) ?? dateForEntry(data.endAt)
                                const hours = typeof data.hours === "number" ? data.hours : null
                                const startAt = dateForEntry(data.startAt)
                                    ?? (endAt && hours !== null ? new Date(endAt.getTime() - hours * 60 * 60 * 1000) : null)
                                if (!endAt || !startAt || startAt >= end || endAt <= start) {
                                    return []
                                }
                                return [{
                                    id: document.id,
                                    type,
                                    date: endAt,
                                    createdAt: dateForEntry(data.createdAt),
                                    allDay: false,
                                    data: { ...data, startAt },
                                } satisfies DayLog]
                            })
                        }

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
                                createdAt: dateForEntry(data.createdAt),
                                allDay: timeField === "date",
                                data,
                            } satisfies DayLog
                        })
                    })),
                    getDocs(query(
                        collection(db, "users", user.uid, "period_logs"),
                        where("date", "<=", selectedDay),
                        orderBy("date", "desc"),
                    )),
                ])
                const periodDates = periodSnapshot.docs
                    .map(document => document.data().date)
                    .filter((date): date is string => typeof date === "string")
                const periodStartDate = mostRecentPeriodStartDate(periodDates)

                if (!cancelled) {
                    setResults({
                        requestKey,
                        logs: logsByType.flat().sort((left, right) => (left.date?.getTime() ?? 0) - (right.date?.getTime() ?? 0)),
                        periodStartDate,
                        error: null,
                    })
                }
            } catch (loadError) {
                if (!cancelled) {
                    setResults({
                        requestKey,
                        logs: [],
                        periodStartDate: null,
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