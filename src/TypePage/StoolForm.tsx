import { useState, type FormEvent } from "react"
import LogFormLayout from "./LogFormLayout"
import { dateTimeValue, inputClassName, localDateTimeValue, requiredText } from "./formUtils"
import { useLogSubmission } from "./useLogSubmission"

export default function StoolForm() {
    const [dateTime, setDateTime] = useState(localDateTimeValue)
    const [notes, setNotes] = useState("")
    const { saving, error, success, save } = useLogSubmission("stool")

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        void save(() => ({
            dateTime: dateTimeValue(dateTime, "Date and time"),
            notes: requiredText(notes, "Notes"),
        }))
    }

    return (
        <LogFormLayout type="stool" saving={saving} error={error} success={success} onSubmit={handleSubmit}>
            <label htmlFor="dateTime" className="flex flex-col gap-1">
                Date and time
                <input id="dateTime" type="datetime-local" value={dateTime} onChange={event => setDateTime(event.target.value)} required className={inputClassName} />
            </label>
            <label htmlFor="notes" className="flex flex-col gap-1">
                Notes
                <textarea id="notes" value={notes} onChange={event => setNotes(event.target.value)} required rows={4} className={inputClassName} />
            </label>
        </LogFormLayout>
    )
}
