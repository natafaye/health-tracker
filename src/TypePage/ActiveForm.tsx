import { useState, type SubmitEvent } from "react"
import DateTimePicker from "./shared/DateTimePicker"
import LogFormLayout from "./shared/LogFormLayout"
import { dateValue, inputClassName, localDateValue, numberValue } from "./shared/formUtils"
import { useLogSubmission } from "./shared/useLogSubmission"

export default function ActiveForm() {
    const [date, setDate] = useState(localDateValue)
    const [minutes, setMinutes] = useState("")
    const { saving, error, success, save } = useLogSubmission("active")

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        void save(() => ({
            date: dateValue(date, "Date"),
            minutes: numberValue(minutes, "Minutes", 0, 1),
        }))
    }

    return (
        <LogFormLayout type="active" saving={saving} error={error} success={success} onSubmit={handleSubmit}>
            <DateTimePicker id="date" value={date} onChange={setDate} showTime={false} />
            <label htmlFor="minutes" className="flex flex-col gap-1">
                Minutes
                <input id="minutes" type="number" min="0" step="1" value={minutes} onChange={event => setMinutes(event.target.value)} required className={inputClassName} />
            </label>
        </LogFormLayout>
    )
}
