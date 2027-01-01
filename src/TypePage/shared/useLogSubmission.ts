import { useState } from "react"
import { LOG_TYPE_DATA, type LogType } from "../../shared/logTypes"
import { useAuth } from "../../Authorization/useAuth"
import { firebaseConfigError } from "../../shared/firebase"
import { useNavigate } from "react-router-dom"

const DAILY_LOG_TYPES = new Set<LogType>(["steps", "active", "period"])

export function useLogSubmission(type: LogType) {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)

    async function save(buildData: () => Record<string, unknown>) {
        setError(null)
        setSuccess(null)

        if (!user) {
            setError("You must be signed in to save a health log.")
            return
        }

        setSaving(true)
        let saved = false
        try {
            const data = buildData()
            const [{ addDoc, collection, doc, getDocs, query, serverTimestamp, where, writeBatch }, { db }] = await Promise.all([
                import("firebase/firestore"),
                import("../../shared/firestore"),
            ])
            if (!db) {
                throw new Error(firebaseConfigError ?? "Firebase is not available.")
            }
            const logsCollection = collection(db, "users", user.uid, `${type}_logs`)
            const logData = { ...data, createdAt: serverTimestamp() }
            if (DAILY_LOG_TYPES.has(type)) {
                if (typeof data.date !== "string") {
                    throw new Error(`${LOG_TYPE_DATA[type].label} logs require a date.`)
                }
                const existingLogs = await getDocs(query(logsCollection, where("date", "==", data.date)))
                const dailyLog = doc(logsCollection, data.date)
                const batch = writeBatch(db)
                existingLogs.docs.forEach(existingLog => {
                    if (existingLog.id !== dailyLog.id) {
                        batch.delete(existingLog.ref)
                    }
                })
                batch.set(dailyLog, logData)
                await batch.commit()
            } else {
                await addDoc(logsCollection, logData)
            }
            setSuccess(`${LOG_TYPE_DATA[type].label} log saved.`)
            saved = true
        } catch (saveError) {
            setError(saveError instanceof Error ? saveError.message : "The health log could not be saved.")
        } finally {
            setSaving(false)
            if (saved) {
                navigate("/")
            }
        }
    }

    return { saving, error, success, save }
}
