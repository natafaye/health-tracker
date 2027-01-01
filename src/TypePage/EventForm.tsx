import { useState, type SubmitEvent } from "react"
import DateTimePicker from "./shared/DateTimePicker"
import LogFormLayout from "./shared/LogFormLayout"
import { dateTimeValue, inputClassName, localDateTimeValue, requiredText } from "./shared/formUtils"
import { useLogSubmission } from "./shared/useLogSubmission"

export default function EventForm() {
    const [dateTime, setDateTime] = useState(localDateTimeValue)
    const [notes, setNotes] = useState("")
    const { saving, error, success, save } = useLogSubmission("event")

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        void save(() => ({
            dateTime: dateTimeValue(dateTime, "Date and time"),
            notes: requiredText(notes, "Notes"),
        }))
    }

    return (
        <LogFormLayout type="event" saving={saving} error={error} success={success} onSubmit={handleSubmit}>
            <DateTimePicker id="dateTime" value={dateTime} onChange={setDateTime} />
            <label htmlFor="notes" className="flex flex-col gap-1">
                <input id="notes" placeholder="Notes" value={notes} onChange={event => setNotes(event.target.value)} required className={inputClassName} />
            </label>
        </LogFormLayout>
    )
}
