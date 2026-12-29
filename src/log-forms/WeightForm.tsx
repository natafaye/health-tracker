import { useState, type FormEvent } from "react"
import LogFormLayout from "./LogFormLayout"
import { dateTimeValue, inputClassName, localDateTimeValue, numberValue } from "./formUtils"
import { useLogSubmission } from "./useLogSubmission"

export default function WeightForm() {
    const [dateTime, setDateTime] = useState(localDateTimeValue)
    const [pounds, setPounds] = useState("")
    const { saving, error, success, save } = useLogSubmission("weight")

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        void save(() => ({
            dateTime: dateTimeValue(dateTime, "Date and time"),
            pounds: numberValue(pounds, "Amount", 0.1, 0.1),
        }))
    }

    return (
        <LogFormLayout type="weight" saving={saving} error={error} success={success} onSubmit={handleSubmit}>
            <label htmlFor="dateTime" className="flex flex-col gap-1">
                Date and time
                <input id="dateTime" type="datetime-local" value={dateTime} onChange={event => setDateTime(event.target.value)} required className={inputClassName} />
            </label>
            <label htmlFor="pounds" className="flex flex-col gap-1">
                Weight (pounds)
                <input id="pounds" type="number" min="0.1" step="0.1" value={pounds} onChange={event => setPounds(event.target.value)} required className={inputClassName} />
            </label>
        </LogFormLayout>
    )
}
