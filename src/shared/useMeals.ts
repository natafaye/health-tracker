import { useEffect, useState } from "react"
import { useAuth } from "../Authorization/useAuth"
import { firebaseConfigError } from "./firebase"

export type PlannedMeal = {
    id: string
    name: string
    foods: string[]
}

function sortMeals(meals: PlannedMeal[]) {
    return [...meals].sort((left, right) => left.name.localeCompare(right.name))
}

export function useMeals() {
    const { user } = useAuth()
    const [meals, setMeals] = useState<PlannedMeal[]>([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let cancelled = false

        async function loadMeals() {
            if (!user) {
                setMeals([])
                setError("You must be signed in to view saved meals.")
                setLoading(false)
                return
            }

            setLoading(true)
            setError(null)
            try {
                const [{ collection, getDocs }, { db }] = await Promise.all([
                    import("firebase/firestore"),
                    import("./firestore"),
                ])
                if (!db) {
                    throw new Error(firebaseConfigError ?? "Firebase is not available.")
                }

                const snapshot = await getDocs(collection(db, "users", user.uid, "meals"))
                const loadedMeals = snapshot.docs.map(document => {
                    const data = document.data()
                    if (
                        typeof data.name !== "string"
                        || !Array.isArray(data.foods)
                        || !data.foods.every((food: unknown) => typeof food === "string")
                    ) {
                        throw new Error(`Saved meal ${document.id} has invalid data.`)
                    }
                    return { id: document.id, name: data.name, foods: data.foods }
                })

                if (!cancelled) {
                    setMeals(sortMeals(loadedMeals))
                }
            } catch (loadError) {
                if (!cancelled) {
                    setError(loadError instanceof Error ? loadError.message : "Could not load saved meals.")
                }
            } finally {
                if (!cancelled) {
                    setLoading(false)
                }
            }
        }

        void loadMeals()
        return () => {
            cancelled = true
        }
    }, [user])

    async function saveMeal(name: string, foods: string[], mealId?: string) {
        if (!user) {
            setError("You must be signed in to save meals.")
            return false
        }

        setSaving(true)
        setError(null)
        try {
            const [{ addDoc, collection, doc, serverTimestamp, updateDoc }, { db }] = await Promise.all([
                import("firebase/firestore"),
                import("./firestore"),
            ])
            if (!db) {
                throw new Error(firebaseConfigError ?? "Firebase is not available.")
            }

            const mealsCollection = collection(db, "users", user.uid, "meals")
            if (mealId) {
                await updateDoc(doc(mealsCollection, mealId), {
                    name,
                    foods,
                    updatedAt: serverTimestamp(),
                })
                setMeals(current => sortMeals(current.map(meal =>
                    meal.id === mealId ? { ...meal, name, foods } : meal,
                )))
            } else {
                const mealDocument = await addDoc(mealsCollection, {
                    name,
                    foods,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp(),
                })
                setMeals(current => sortMeals([...current, { id: mealDocument.id, name, foods }]))
            }
            return true
        } catch (saveError) {
            setError(saveError instanceof Error ? saveError.message : "Could not save the meal.")
            return false
        } finally {
            setSaving(false)
        }
    }

    async function deleteMeal(mealId: string) {
        if (!user) {
            setError("You must be signed in to delete meals.")
            return false
        }

        setSaving(true)
        setError(null)
        try {
            const [{ collection, deleteDoc, doc }, { db }] = await Promise.all([
                import("firebase/firestore"),
                import("./firestore"),
            ])
            if (!db) {
                throw new Error(firebaseConfigError ?? "Firebase is not available.")
            }

            await deleteDoc(doc(collection(db, "users", user.uid, "meals"), mealId))
            setMeals(current => current.filter(meal => meal.id !== mealId))
            return true
        } catch (deleteError) {
            setError(deleteError instanceof Error ? deleteError.message : "Could not delete the meal.")
            return false
        } finally {
            setSaving(false)
        }
    }

    return { meals, loading, saving, error, saveMeal, deleteMeal }
}
