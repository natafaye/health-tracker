import { useState, type FormEvent } from "react"
import LogFormLayout from "./LogFormLayout"
import { dateValue, inputClassName, localDateValue } from "./formUtils"
import { useLogSubmission } from "./useLogSubmission"

export default function PeriodForm() {
    const [date, setDate] = useState(localDateValue)
    const { saving, error, success, save } = useLogSubmission("period")

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        void save(() => ({ date: dateValue(date, "Date") }))
    }

    return (
        <LogFormLayout type="period" saving={saving} error={error} success={success} onSubmit={handleSubmit}>
            <label htmlFor="date" className="flex flex-col gap-1">
                Date
                <input id="date" type="date" value={date} onChange={event => setDate(event.target.value)} required className={inputClassName} />
            </label>
        </LogFormLayout>
    )
}
