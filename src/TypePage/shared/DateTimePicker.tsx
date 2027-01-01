import { useRef, useState } from "react"
import { getRecentDateOptions, inputClassName, localDateTimeValue } from "./formUtils"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faAngleDown } from "@fortawesome/free-solid-svg-icons"

type DateTimePickerProps = {
    id: string
    value: string
    onChange: (value: string) => void
    showTime?: boolean
}

export default function DateTimePicker({
    id,
    value,
    onChange,
    showTime = true,
}: DateTimePickerProps) {
    const date = value.slice(0, 10)
    const time = showTime ? value.slice(11) : ""
    const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)
    const datePickerTriggerRef = useRef<HTMLButtonElement>(null)
    const [dateOptions] = useState(getRecentDateOptions)
    const todayValue = dateOptions[dateOptions.length - 1].value
    const selectedDateOption = dateOptions.find(option => option.value === date)

    function closeDatePicker() {
        setIsDatePickerOpen(false)
        datePickerTriggerRef.current?.focus()
    }

    return (
        <div className={showTime ? "flex items-end gap-2" : "relative"}>
            <div className={showTime ? "relative grow" : "relative w-full"}>
                <button
                    ref={datePickerTriggerRef}
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={isDatePickerOpen}
                    aria-controls={`${id}-date-options`}
                    onClick={() => setIsDatePickerOpen(open => !open)}
                    className="flex w-full items-center justify-between gap-2 rounded-lg border border-zinc-600 bg-zinc-900 px-2 py-2 text-left text-zinc-100 transition-colors hover:border-purple-400 focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-400/40"
                >
                    <span className="min-w-0 truncate">
                        {selectedDateOption
                            ? `${selectedDateOption.weekday} · ${selectedDateOption.dateLabel}`
                            : "Choose date"}
                        {/* {selectedDateOption?.isToday && <span className="ml-2 text-sm text-purple-300">Today</span>} */}
                    </span>
                    <span aria-hidden="true"><FontAwesomeIcon icon={faAngleDown}/></span>
                </button>
                {isDatePickerOpen && (
                    <div
                        id={`${id}-date-options`}
                        role="listbox"
                        aria-label="Choose date"
                        onKeyDown={event => {
                            if (event.key === "Escape") closeDatePicker()
                        }}
                        className="absolute z-20 flex max-h-64 w-full flex-col gap-2 overflow-y-auto rounded-lg border border-zinc-600 bg-zinc-900 p-2"
                    >
                        {dateOptions.map(option => (
                            <button
                                key={option.value}
                                type="button"
                                role="option"
                                aria-selected={date === option.value}
                                onClick={() => {
                                    onChange(showTime ? `${option.value}T${time}` : option.value)
                                    closeDatePicker()
                                }}
                                className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors ${date === option.value
                                    ? "border-purple-400 bg-purple-950/60 text-purple-100"
                                    : "border-zinc-600 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
                                    }`}
                            >
                                <span>{option.weekday}</span>
                                <span className="flex items-center gap-2">
                                    {/* {option.isToday && <span className="text-xs text-purple-300">Today</span>} */}
                                    <span className="text-sm">{option.dateLabel}</span>
                                </span>
                            </button>
                        ))}
                    </div>
                )}
            </div>
            {showTime && (
                <input
                    id={`${id}-time`}
                    type="time"
                    value={time}
                    max={date === todayValue ? localDateTimeValue().slice(11) : undefined}
                    onChange={event => onChange(`${date}T${event.target.value}`)}
                    required
                    className={inputClassName}
                />
            )}
        </div>
    )
}
