import { Link } from "react-router-dom"
import { useMeals } from "./shared/useMeals"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faPencil } from "@fortawesome/free-solid-svg-icons"

export default function Meals() {
    const { meals, loading, error } = useMeals()

    return (
        <main className="mx-auto my-6 w-full max-w-2xl px-4 text-zinc-100">
            <div className="mb-6 flex items-center justify-between gap-4">
                <h1 className="text-3xl font-special">Meal Planning</h1>
                <Link
                    to="/meals/new"
                    className="rounded-lg bg-linear-to-br from-cyan-500 to-blue-800 px-4 py-2 font-semibold text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                >
                    Add meal
                </Link>
            </div>

            <section aria-label="Saved meals">
                <h2 className="mb-3 text-xl font-semibold">Saved meals</h2>
                {error && <p role="alert" className="mb-3 rounded-lg border border-red-900 bg-red-950/60 p-3 text-red-200">{error}</p>}
                {loading ? (
                    <p className="text-zinc-400">Loading meals...</p>
                ) : meals.length === 0 ? (
                    <p className="rounded-xl bg-zinc-800 p-4 text-zinc-400">No meals saved yet.</p>
                ) : (
                    <ul className="flex flex-col gap-3">
                        {meals.map(meal => (
                            <li key={meal.id} className="rounded-xl border border-zinc-700 bg-zinc-800 p-4">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <h3 className="font-semibold">{meal.name}</h3>
                                        <p className="mt-1 wrap-break-word text-sm text-zinc-300">{meal.foods.join(", ")}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Link
                                            to={`/meals/${meal.id}/edit`}
                                            aria-label="edit"
                                            className="rounded-lg border border-zinc-600 p-3 text-sm transition hover:bg-zinc-700"
                                        >
                                            <FontAwesomeIcon icon={faPencil}/>
                                        </Link>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </main>
    )
}
