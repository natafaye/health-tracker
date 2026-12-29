import { useState, type FormEvent } from "react"
import LogFormLayout from "./LogFormLayout"
import { dateTimeValue, inputClassName, localDateTimeValue, requiredText } from "./formUtils"
import { useLogSubmission } from "./useLogSubmission"

export default function FoodForm() {
    const [dateTime, setDateTime] = useState(localDateTimeValue)
    const [foodsText, setFoodsText] = useState("")
    const { saving, error, success, save } = useLogSubmission("food")

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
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
            <label htmlFor="dateTime" className="flex flex-col gap-1">
                Date and time
                <input id="dateTime" type="datetime-local" value={dateTime} onChange={event => setDateTime(event.target.value)} required className={inputClassName} />
            </label>
            <label htmlFor="foods" className="flex flex-col gap-1">
                Foods eaten (one per line)
                <textarea id="foods" value={foodsText} onChange={event => setFoodsText(event.target.value)} required rows={5} className={inputClassName} />
            </label>
        </LogFormLayout>
    )
}
