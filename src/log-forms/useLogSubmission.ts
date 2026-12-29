import { useState } from "react"
import { LOG_TITLES, type LogType } from "../logTypes"
import { useAuth } from "../useAuth"
import { firebaseConfigError } from "../firebase"

export function useLogSubmission(type: LogType) {
    const { user } = useAuth()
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
        try {
            const data = buildData()
            const [{ addDoc, collection, serverTimestamp }, { db }] = await Promise.all([
                import("firebase/firestore"),
                import("../firestore"),
            ])
            if (!db) {
                throw new Error(firebaseConfigError ?? "Firebase is not available.")
            }
            await addDoc(collection(db, "users", user.uid, `${type}_logs`), {
                ...data,
                createdAt: serverTimestamp(),
            })
            setSuccess(`${LOG_TITLES[type]} log saved.`)
        } catch (saveError) {
            setError(saveError instanceof Error ? saveError.message : "The health log could not be saved.")
        } finally {
            setSaving(false)
        }
    }

    return { saving, error, success, save }
}
