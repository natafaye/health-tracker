import { useState, type SubmitEvent } from "react";
import LogFormLayout from "./LogFormLayout";
import {
    dateTimeValue,
    inputClassName,
    localDateTimeValue,
    numberValue,
} from "./formUtils";
import { useLogSubmission } from "./useLogSubmission";
import clsx from "clsx";

const ENERGY_LEVELS = [
    { value: 1, label: "Very low" },
    { value: 2, label: "Low" },
    { value: 3, label: "Moderate" },
    { value: 4, label: "High" },
    { value: 5, label: "Very high" },
];

export default function EnergyForm() {
    const [dateTime, setDateTime] = useState(localDateTimeValue);
    const [value, setValue] = useState("");
    const { saving, error, success, save } = useLogSubmission("energy");

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        void save(() => ({
            dateTime: dateTimeValue(dateTime, "Date and time"),
            value: numberValue(value, "Energy", 1, 1, 5),
        }));
    }

    return (
        <LogFormLayout
            type="energy"
            saving={saving}
            error={error}
            success={success}
            onSubmit={handleSubmit}
        >
            <label htmlFor="dateTime" className="flex flex-col gap-1">
                Date and time
                <input
                    id="dateTime"
                    type="datetime-local"
                    value={dateTime}
                    onChange={(event) => setDateTime(event.target.value)}
                    required
                    className={inputClassName}
                />
            </label>
            <fieldset>
                <legend className="mb-2">Energy level (1-5)</legend>
                <div className="grid grid-cols-5 gap-2">
                    {ENERGY_LEVELS.map((level) => (
                        <label
                            key={level.value}
                            className={clsx(
                                "flex cursor-pointer flex-col items-center rounded-lg border p-2",
                                Number(value) === level.value ? "border-cyan-800 bg-cyan-50" : "border-zinc-200"
                            )}
                        >
                            <input
                                className="sr-only"
                                type="radio"
                                name="energy"
                                value={level.value}
                                checked={value === String(level.value)}
                                onChange={(event) => setValue(event.target.value)}
                                required
                            />
                            <span className="text-lg font-semibold">{level.value}</span>
                            <span className="text-center text-xs">{level.label}</span>
                        </label>
                    ))}
                </div>
            </fieldset>
        </LogFormLayout>
    );
}
