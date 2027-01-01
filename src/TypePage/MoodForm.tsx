import { useState, type SubmitEvent } from "react"
import DateTimePicker from "./shared/DateTimePicker"
import LogFormLayout from "./shared/LogFormLayout"
import LevelSelector from "./shared/LevelSelector"
import { dateTimeValue, localDateTimeValue, numberValue } from "./shared/formUtils"
import { useLogSubmission } from "./shared/useLogSubmission"

const MOODS = [
    { value: 1, symbol: "😞", label: "Overwhelmed with irritation" },
    { value: 2, symbol: "🙁", label: "Irritated" },
    { value: 3, symbol: "😐", label: "Neutral" },
    { value: 4, symbol: "🙂", label: "At peace" },
    { value: 5, symbol: "😄", label: "Completely unruffleable" },
]

export default function MoodForm() {
    const [dateTime, setDateTime] = useState(localDateTimeValue)
    const [value, setValue] = useState("3")
    const { saving, error, success, save } = useLogSubmission("mood")

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        void save(() => ({
            dateTime: dateTimeValue(dateTime, "Date and time"),
            value: numberValue(value, "Mood", 1, 1, 5),
        }))
    }

    return (
        <LogFormLayout type="mood" saving={saving} error={error} success={success} onSubmit={handleSubmit}>
            <DateTimePicker id="dateTime" value={dateTime} onChange={setDateTime} />
            <LevelSelector
                name="mood"
                value={value}
                options={MOODS}
                onChange={setValue}
                color="yellow"
            />
        </LogFormLayout>
    )
}
