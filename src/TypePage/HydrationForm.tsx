import { useState, type FormEvent } from "react"
import LogFormLayout from "./LogFormLayout"
import { dateTimeValue, inputClassName, localDateTimeValue, numberValue } from "./formUtils"
import { useLogSubmission } from "./useLogSubmission"

export default function HydrationForm() {
    const [dateTime, setDateTime] = useState(localDateTimeValue)
    const [cups, setCups] = useState(0.5)
    const { saving, error, success, save } = useLogSubmission("hydration")

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        void save(() => ({
            dateTime: dateTimeValue(dateTime, "Date and time"),
            cups: numberValue(String(cups), "Cups", 0.5, 0.5),
        }))
    }

    return (
        <LogFormLayout type="hydration" saving={saving} error={error} success={success} onSubmit={handleSubmit}>
            <label htmlFor="dateTime" className="flex flex-col gap-1">
                Date and time
                <input id="dateTime" type="datetime-local" value={dateTime} onChange={event => setDateTime(event.target.value)} required className={inputClassName} />
            </label>
            <label htmlFor="cups" className="flex flex-col gap-1">
                Cups of water: {cups}
                <input id="cups" type="range" min="0.5" max="20" step="0.5" value={cups} onChange={event => setCups(Number(event.target.value))} className="accent-cyan-800" />
                <span className="flex justify-between text-sm text-zinc-600"><span>0.5 cup</span><span>20 cups</span></span>
            </label>
        </LogFormLayout>
    )
}
