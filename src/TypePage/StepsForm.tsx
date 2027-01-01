import { useState, type SubmitEvent } from "react"
import DateTimePicker from "./shared/DateTimePicker"
import LogFormLayout from "./shared/LogFormLayout"
import { dateValue, inputClassName, localDateValue, numberValue } from "./shared/formUtils"
import { useLogSubmission } from "./shared/useLogSubmission"

export default function StepsForm() {
    const [date, setDate] = useState(localDateValue)
    const [steps, setSteps] = useState("")
    const { saving, error, success, save } = useLogSubmission("steps")

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        void save(() => ({
            date: dateValue(date, "Date"),
            steps: numberValue(steps, "Steps", 0, 1),
        }))
    }

    return (
        <LogFormLayout type="steps" saving={saving} error={error} success={success} onSubmit={handleSubmit}>
            <DateTimePicker id="date" value={date} onChange={setDate} showTime={false} />
            <label htmlFor="steps" className="flex flex-col gap-1">
                Steps
                <input id="steps" type="number" min="0" step="1" value={steps} onChange={event => setSteps(event.target.value)} required className={inputClassName} />
            </label>
        </LogFormLayout>
    )
}
