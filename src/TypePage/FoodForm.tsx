import { useState, type SubmitEvent } from "react"
import DateTimePicker from "./shared/DateTimePicker"
import LogFormLayout from "./shared/LogFormLayout"
import { dateTimeValue, inputClassName, localDateTimeValue, requiredText } from "./shared/formUtils"
import { useLogSubmission } from "./shared/useLogSubmission"
import { useMeals } from "../shared/useMeals"

export default function FoodForm() {
    const [dateTime, setDateTime] = useState(localDateTimeValue)
    const [foodsText, setFoodsText] = useState("")
    const [selectedMealId, setSelectedMealId] = useState("")
    const { meals, loading: mealsLoading, error: mealsError } = useMeals()
    const { saving, error, success, save } = useLogSubmission("food")

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        void save(() => {
            const foods = requiredText(foodsText, "Foods eaten")
                .split(/\r?\n/)
                .map(food => food.trim())
                .filter(Boolean)
            if (!foods.length) {
                throw new Error("Enter at least one food.")
            }
            return { dateTime: dateTimeValue(dateTime, "Date and time"), foods }
        })
    }

    return (
        <LogFormLayout type="food" saving={saving} error={error} success={success} onSubmit={handleSubmit}>
            <DateTimePicker id="dateTime" value={dateTime} onChange={setDateTime} />
            <label htmlFor="savedMeal" className="flex flex-col gap-1">
                Choose a saved meal (optional)
                <select
                    id="savedMeal"
                    value={selectedMealId}
                    disabled={mealsLoading || meals.length === 0}
                    onChange={event => {
                        const mealId = event.target.value
                        setSelectedMealId(mealId)
                        const selectedMeal = meals.find(meal => meal.id === mealId)
                        if (selectedMeal) {
                            setFoodsText(selectedMeal.foods.join("\n"))
                        }
                    }}
                    className={inputClassName}
                >
                    <option value="">
                        {mealsLoading ? "Loading saved meals..." : meals.length ? "Select a meal" : "No saved meals"}
                    </option>
                    {meals.map(meal => (
                        <option key={meal.id} value={meal.id}>{meal.name}</option>
                    ))}
                </select>
            </label>
            {mealsError && <p role="alert" className="rounded-lg border border-red-900 bg-red-950/60 p-3 text-red-200">{mealsError}</p>}
            <label htmlFor="foods" className="flex flex-col gap-1">
                Foods (one per line)
                <textarea
                    id="foods"
                    value={foodsText}
                    onChange={event => {
                        setFoodsText(event.target.value)
                        setSelectedMealId("")
                    }}
                    required
                    rows={5}
                    className={inputClassName}
                />
            </label>
        </LogFormLayout>
    )
}
