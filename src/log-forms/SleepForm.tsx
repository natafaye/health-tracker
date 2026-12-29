import { useState, type FormEvent } from "react"
import LogFormLayout from "./LogFormLayout"
import { dateTimeValue, inputClassName, localDateTimeValue, numberValue } from "./formUtils"
import { useLogSubmission } from "./useLogSubmission"

export default function SleepForm() {
    const [endAt, setEndAt] = useState(localDateTimeValue)
    const [hours, setHours] = useState("")
    const { saving, error, success, save } = useLogSubmission("sleep")

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        void save(() => ({
            endAt: dateTimeValue(endAt, "End date and time"),
            hours: numberValue(hours, "Hours", 0.25, 0.25),
        }))
    }

    return (
        <LogFormLayout type="sleep" saving={saving} error={error} success={success} onSubmit={handleSubmit}>
            <label htmlFor="endAt" className="flex flex-col gap-1">
                End date and time
                <input id="endAt" type="datetime-local" value={endAt} onChange={event => setEndAt(event.target.value)} required className={inputClassName} />
            </label>
            <label htmlFor="hours" className="flex flex-col gap-1">
                Hours of sleep
                <input id="hours" type="number" min="0.25" step="0.25" value={hours} onChange={event => setHours(event.target.value)} required className={inputClassName} />
            </label>
        </LogFormLayout>
    )
}
