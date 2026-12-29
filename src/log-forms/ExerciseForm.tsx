import { useState, type FormEvent } from "react"
import LogFormLayout from "./LogFormLayout"
import { dateTimeValue, inputClassName, localDateTimeValue, numberValue, requiredText } from "./formUtils"
import { useLogSubmission } from "./useLogSubmission"

export default function ExerciseForm() {
    const [dateTime, setDateTime] = useState(localDateTimeValue)
    const [exerciseType, setExerciseType] = useState("")
    const [durationMinutes, setDurationMinutes] = useState("")
    const { saving, error, success, save } = useLogSubmission("exercise")

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        void save(() => ({
            dateTime: dateTimeValue(dateTime, "Date and time"),
            exerciseType: requiredText(exerciseType, "Type"),
            durationMinutes: numberValue(durationMinutes, "Length", 1, 1),
        }))
    }

    return (
        <LogFormLayout type="exercise" saving={saving} error={error} success={success} onSubmit={handleSubmit}>
            <label htmlFor="dateTime" className="flex flex-col gap-1">
                Date and time
                <input id="dateTime" type="datetime-local" value={dateTime} onChange={event => setDateTime(event.target.value)} required className={inputClassName} />
            </label>
            <label htmlFor="exerciseType" className="flex flex-col gap-1">
                Exercise type
                <input id="exerciseType" type="text" value={exerciseType} onChange={event => setExerciseType(event.target.value)} required className={inputClassName} />
            </label>
            <label htmlFor="durationMinutes" className="flex flex-col gap-1">
                Length (minutes)
                <input id="durationMinutes" type="number" min="1" step="1" value={durationMinutes} onChange={event => setDurationMinutes(event.target.value)} required className={inputClassName} />
            </label>
        </LogFormLayout>
    )
}
