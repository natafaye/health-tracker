export const inputClassName = "rounded-lg border border-zinc-600 bg-zinc-900 p-2 text-zinc-100 placeholder:text-zinc-500 accent-cyan-400 scheme-dark focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/40"

export function localDateTimeValue() {
    const now = new Date()
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
    return now.toISOString().slice(0, 16)
}

export function localDateValue() {
    return localDateTimeValue().slice(0, 10)
}

export function getRecentDateOptions() {
    const today = new Date()
    today.setHours(12, 0, 0, 0)
    return Array.from({ length: 8 }, (_, index) => {
        const date = new Date(today)
        date.setDate(date.getDate() - (7 - index))
        const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
        return {
            value,
            weekday: date.toLocaleDateString(undefined, { weekday: "long" }),
            dateLabel: date.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
            isToday: index === 7,
        }
    })
}

export function requiredText(value: string, label: string) {
    const trimmed = value.trim()
    if (!trimmed) {
        throw new Error(`${label} is required.`)
    }
    return trimmed
}

export function numberValue(
    rawValue: string,
    label: string,
    min: number,
    step: number,
    max = Number.POSITIVE_INFINITY,
) {
    const value = Number(requiredText(rawValue, label))
    const isValidStep = Math.abs((value - min) / step - Math.round((value - min) / step)) <= 1e-8
    if (!Number.isFinite(value) || value < min || value > max || !isValidStep) {
        const range = Number.isFinite(max) ? `between ${min} and ${max}` : `at least ${min}`
        throw new Error(`${label} must be ${range} and use increments of ${step}.`)
    }
    return value
}

export function dateTimeValue(rawValue: string, label: string) {
    const value = new Date(requiredText(rawValue, label))
    if (Number.isNaN(value.getTime())) {
        throw new Error(`${label} must be a valid date and time.`)
    }
    return value
}

export function dateValue(rawValue: string, label: string) {
    const value = requiredText(rawValue, label)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(`${value}T00:00:00`))) {
        throw new Error(`${label} must be a valid date.`)
    }
    return value
}
