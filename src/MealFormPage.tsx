import { useState, type FormEvent } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { inputClassName } from "./TypePage/shared/formUtils"
import { useMeals, type PlannedMeal } from "./shared/useMeals"

function MealForm({
    meal,
    saving,
    error,
    onSave,
    onDelete,
}: {
    meal: PlannedMeal | null
    saving: boolean
    error: string | null
    onSave: (name: string, foods: string[], mealId?: string) => Promise<boolean>
    onDelete: (mealId: string) => Promise<boolean>
}) {
    const navigate = useNavigate()
    const [name, setName] = useState(meal?.name ?? "")
    const [foodsText, setFoodsText] = useState(meal?.foods.join("\n") ?? "")
    const [validationError, setValidationError] = useState<string | null>(null)

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const trimmedName = name.trim()
        const foods = foodsText.split(/\r?\n/).map(food => food.trim()).filter(Boolean)
        if (!trimmedName) {
            setValidationError("Enter a meal name.")
            return
        }
        if (!foods.length) {
            setValidationError("Add at least one food to the meal.")
            return
        }

        setValidationError(null)
        if (await onSave(trimmedName, foods, meal?.id)) {
            navigate("/meals")
        }
    }

    async function handleDelete() {
        if (!meal || !window.confirm(`Delete "${meal.name}"? Existing food logs will not be changed.`)) {
            return
        }
        if (await onDelete(meal.id)) {
            navigate("/meals")
        }
    }

    return (
        <main className="mx-auto my-6 w-full max-w-lg px-4 text-zinc-100">
            <div className="mb-6 flex items-center justify-between gap-4">
                <h1 className="text-3xl font-special">{meal ? "Edit meal" : "Create meal"}</h1>
                <Link to="/meals" className="rounded-lg border border-zinc-600 px-3 py-2 text-sm transition hover:bg-zinc-700">
                    Cancel
                </Link>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-zinc-700 bg-zinc-800 p-5">
                {error && <p role="alert" className="rounded-lg border border-red-900 bg-red-950/60 p-3 text-red-200">{error}</p>}
                {validationError && <p role="alert" className="rounded-lg border border-red-900 bg-red-950/60 p-3 text-red-200">{validationError}</p>}
                <label htmlFor="mealName" className="flex flex-col gap-1">
                    Meal name
                    <input
                        id="mealName"
                        type="text"
                        value={name}
                        onChange={event => setName(event.target.value)}
                        required
                        className={inputClassName}
                    />
                </label>
                <label htmlFor="mealFoods" className="flex flex-col gap-1">
                    Foods (one per line)
                    <textarea
                        id="mealFoods"
                        value={foodsText}
                        onChange={event => setFoodsText(event.target.value)}
                        required
                        rows={5}
                        className={inputClassName}
                    />
                </label>
                <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-linear-to-br from-cyan-500 to-blue-800 p-3 font-semibold text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {saving ? "Saving..." : meal ? "Update meal" : "Save meal"}
                </button>
            </form>
            {meal && (
                <button
                    type="button"
                    onClick={() => void handleDelete()}
                    disabled={saving}
                    className="mt-4 w-full rounded-lg border border-red-400 p-3 font-semibold text-red-300 transition hover:bg-red-950/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    Delete meal
                </button>
            )}
        </main>
    )
}

export default function MealFormPage() {
    const { mealId } = useParams()
    const { meals, loading, saving, error, saveMeal, deleteMeal } = useMeals()
    const meal = mealId ? meals.find(candidate => candidate.id === mealId) ?? null : null

    if (mealId && loading) {
        return <p className="p-6 text-center text-zinc-400">Loading meal...</p>
    }

    if (mealId && !meal) {
        return (
            <main className="mx-auto my-6 w-full max-w-lg px-4 text-zinc-100">
                <p role="alert" className="mb-4 rounded-lg border border-red-900 bg-red-950/60 p-3 text-red-200">
                    {error ?? "Meal not found."}
                </p>
                <Link to="/meals" className="text-cyan-300 hover:text-cyan-200">Back to meals</Link>
            </main>
        )
    }

    return <MealForm meal={meal} saving={saving} error={error} onSave={saveMeal} onDelete={deleteMeal} />
}
