import { useState, type FormEvent } from "react"
import LogFormLayout from "./LogFormLayout"
import { dateValue, inputClassName, localDateValue, numberValue } from "./formUtils"
import { useLogSubmission } from "./useLogSubmission"

export default function ActiveForm() {
    const [date, setDate] = useState(localDateValue)
    const [minutes, setMinutes] = useState("")
    const { saving, error, success, save } = useLogSubmission("active")

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        void save(() => ({
            date: dateValue(date, "Date"),
            minutes: numberValue(minutes, "Number of minutes", 0, 1),
        }))
    }

    return (
        <LogFormLayout type="active" saving={saving} error={error} success={success} onSubmit={handleSubmit}>
            <label htmlFor="date" className="flex flex-col gap-1">
                Date
                <input id="date" type="date" value={date} onChange={event => setDate(event.target.value)} required className={inputClassName} />
            </label>
            <label htmlFor="minutes" className="flex flex-col gap-1">
                Number of minutes
                <input id="minutes" type="number" min="0" step="1" value={minutes} onChange={event => setMinutes(event.target.value)} required className={inputClassName} />
            </label>
        </LogFormLayout>
    )
}
