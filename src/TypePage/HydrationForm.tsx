import { useState, type SubmitEvent } from "react"
import DateTimePicker from "./shared/DateTimePicker"
import LogFormLayout from "./shared/LogFormLayout"
import MetricSlider from "./shared/MetricSlider"
import { dateTimeValue, localDateTimeValue, numberValue } from "./shared/formUtils"
import { useLogSubmission } from "./shared/useLogSubmission"

export default function HydrationForm() {
    const [dateTime, setDateTime] = useState(localDateTimeValue)
    const [cups, setCups] = useState(2)
    const { saving, error, success, save } = useLogSubmission("hydration")

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        void save(() => ({
            dateTime: dateTimeValue(dateTime, "Date and time"),
            cups: numberValue(String(cups), "Cups", 0.5, 0.5),
        }))
    }

    return (
        <LogFormLayout type="hydration" saving={saving} error={error} success={success} onSubmit={handleSubmit}>
            <DateTimePicker id="dateTime" value={dateTime} onChange={setDateTime} />
            <MetricSlider
                id="cups"
                value={cups}
                min={1}
                max={6}
                step={0.5}
                color="blue"
                label="cups"
                scaleLabels={{ min: "1 cup", max: "10 cups" }}
                onChange={setCups}
            />
        </LogFormLayout>
    )
}
