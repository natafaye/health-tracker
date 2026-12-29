import { useState, type FormEvent } from "react"
import LogFormLayout from "./LogFormLayout"
import { dateTimeValue, inputClassName, localDateTimeValue, numberValue } from "./formUtils"
import { useLogSubmission } from "./useLogSubmission"

const MOODS = [
    { value: 1, emoji: "😞", label: "Very bad" },
    { value: 2, emoji: "🙁", label: "Bad" },
    { value: 3, emoji: "😐", label: "Okay" },
    { value: 4, emoji: "🙂", label: "Good" },
    { value: 5, emoji: "😄", label: "Very good" },
]

export default function MoodForm() {
    const [dateTime, setDateTime] = useState(localDateTimeValue)
    const [value, setValue] = useState("")
    const { saving, error, success, save } = useLogSubmission("mood")

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        void save(() => ({
            dateTime: dateTimeValue(dateTime, "Date and time"),
            value: numberValue(value, "Mood", 1, 1, 5),
        }))
    }

    return (
        <LogFormLayout type="mood" saving={saving} error={error} success={success} onSubmit={handleSubmit}>
            <label htmlFor="dateTime" className="flex flex-col gap-1">
                Date and time
                <input id="dateTime" type="datetime-local" value={dateTime} onChange={event => setDateTime(event.target.value)} required className={inputClassName} />
            </label>
            <fieldset>
                <legend className="mb-2">How are you feeling?</legend>
                <div className="grid grid-cols-5 gap-2">
                    {MOODS.map(mood => (
                        <label key={mood.value} className={`flex cursor-pointer flex-col items-center rounded-lg border p-2 ${Number(value) === mood.value ? "border-cyan-800 bg-cyan-50" : "border-zinc-200"}`}>
                            <input className="sr-only" type="radio" name="mood" value={mood.value} checked={value === String(mood.value)} onChange={event => setValue(event.target.value)} required />
                            <span className="text-3xl" aria-hidden="true">{mood.emoji}</span>
                            <span className="text-xs">{mood.label}</span>
                        </label>
                    ))}
                </div>
            </fieldset>
        </LogFormLayout>
    )
}
