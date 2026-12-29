import { useState, type FormEvent } from "react"
import LogFormLayout from "./LogFormLayout"
import { dateValue, inputClassName, localDateValue, numberValue } from "./formUtils"
import { useLogSubmission } from "./useLogSubmission"

export default function StepsForm() {
    const [date, setDate] = useState(localDateValue)
    const [steps, setSteps] = useState("")
    const { saving, error, success, save } = useLogSubmission("steps")

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        void save(() => ({
            date: dateValue(date, "Date"),
            steps: numberValue(steps, "Number of steps", 0, 1),
        }))
    }

    return (
        <LogFormLayout type="steps" saving={saving} error={error} success={success} onSubmit={handleSubmit}>
            <label htmlFor="date" className="flex flex-col gap-1">
                Date
                <input id="date" type="date" value={date} onChange={event => setDate(event.target.value)} required className={inputClassName} />
            </label>
            <label htmlFor="steps" className="flex flex-col gap-1">
                Number of steps
                <input id="steps" type="number" min="0" step="1" value={steps} onChange={event => setSteps(event.target.value)} required className={inputClassName} />
            </label>
        </LogFormLayout>
    )
}
