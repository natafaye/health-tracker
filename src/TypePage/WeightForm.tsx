import { useState, type SubmitEvent } from "react"
import DateTimePicker from "./shared/DateTimePicker"
import LogFormLayout from "./shared/LogFormLayout"
import { dateTimeValue, inputClassName, localDateTimeValue, numberValue } from "./shared/formUtils"
import { useLogSubmission } from "./shared/useLogSubmission"

export default function WeightForm() {
    const [dateTime, setDateTime] = useState(localDateTimeValue)
    const [pounds, setPounds] = useState("")
    const { saving, error, success, save } = useLogSubmission("weight")

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        void save(() => ({
            dateTime: dateTimeValue(dateTime, "Date and time"),
            pounds: numberValue(pounds, "Amount", 0.1, 0.1),
        }))
    }

    return (
        <LogFormLayout type="weight" saving={saving} error={error} success={success} onSubmit={handleSubmit}>
            <DateTimePicker id="dateTime" value={dateTime} onChange={setDateTime} />
            <label htmlFor="pounds" className="flex flex-col gap-1">
                Weight
                <input id="pounds" type="number" min="0.1" step="0.1" value={pounds} onChange={event => setPounds(event.target.value)} required className={inputClassName} />
            </label>
        </LogFormLayout>
    )
}
