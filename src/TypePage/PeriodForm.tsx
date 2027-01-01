import { useState, type SubmitEvent } from "react"
import DateTimePicker from "./shared/DateTimePicker"
import LogFormLayout from "./shared/LogFormLayout"
import { dateValue, localDateValue } from "./shared/formUtils"
import { useLogSubmission } from "./shared/useLogSubmission"

export default function PeriodForm() {
    const [date, setDate] = useState(localDateValue)
    const { saving, error, success, save } = useLogSubmission("period")

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        void save(() => ({ date: dateValue(date, "Date") }))
    }

    return (
        <LogFormLayout type="period" saving={saving} error={error} success={success} onSubmit={handleSubmit}>
            <DateTimePicker id="date" value={date} onChange={setDate} showTime={false} />
        </LogFormLayout>
    )
}
