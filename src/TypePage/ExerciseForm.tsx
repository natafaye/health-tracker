import { useState, type SubmitEvent } from "react"
import DateTimePicker from "./shared/DateTimePicker"
import LogFormLayout from "./shared/LogFormLayout"
import { dateTimeValue, inputClassName, localDateTimeValue, numberValue, requiredText } from "./shared/formUtils"
import { useLogSubmission } from "./shared/useLogSubmission"

export default function ExerciseForm() {
    const [dateTime, setDateTime] = useState(localDateTimeValue)
    const [exerciseType, setExerciseType] = useState("")
    const [durationMinutes, setDurationMinutes] = useState("")
    const { saving, error, success, save } = useLogSubmission("exercise")

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        void save(() => ({
            dateTime: dateTimeValue(dateTime, "Date and time"),
            exerciseType: requiredText(exerciseType, "Type"),
            durationMinutes: numberValue(durationMinutes, "Length", 1, 1),
        }))
    }

    return (
        <LogFormLayout type="exercise" saving={saving} error={error} success={success} onSubmit={handleSubmit}>
            <DateTimePicker id="dateTime" value={dateTime} onChange={setDateTime} />
            <label htmlFor="exerciseType" className="flex flex-col gap-1">
                Type
                <input id="exerciseType" type="text" value={exerciseType} onChange={event => setExerciseType(event.target.value)} required className={inputClassName} />
            </label>
            <label htmlFor="durationMinutes" className="flex flex-col gap-1">
                Minutes
                <input id="durationMinutes" type="number" min="1" step="1" value={durationMinutes} onChange={event => setDurationMinutes(event.target.value)} required className={inputClassName} />
            </label>
        </LogFormLayout>
    )
}
