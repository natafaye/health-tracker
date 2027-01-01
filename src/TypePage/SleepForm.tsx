import { useState, type SubmitEvent } from "react"
import LogFormLayout from "./shared/LogFormLayout"
import DateTimePicker from "./shared/DateTimePicker"
import MetricSlider from "./shared/MetricSlider"
import { dateTimeValue, localDateTimeValue, numberValue } from "./shared/formUtils"
import { useLogSubmission } from "./shared/useLogSubmission"

export default function SleepForm() {
    const [endAt, setEndAt] = useState(localDateTimeValue)
    const [hours, setHours] = useState(8)
    const { saving, error, success, save } = useLogSubmission("sleep")

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        void save(() => {
            const end = dateTimeValue(endAt, "End date and time")
            const durationHours = numberValue(String(hours), "Hours", 0.25, 0.25)
            return {
                endDateTime: end,
                hours: durationHours,
            }
        })
    }

    return (
        <LogFormLayout type="sleep" saving={saving} error={error} success={success} onSubmit={handleSubmit}>
            <DateTimePicker id="endAt" value={endAt} onChange={setEndAt} />
            <div className="mb-5 mt-3">
                <MetricSlider
                    id="hours"
                    value={hours}
                    min={0.25}
                    max={10}
                    step={0.25}
                    color="purple"
                    label="hours"
                    onChange={setHours}
                />
            </div>
        </LogFormLayout>
    )
}
