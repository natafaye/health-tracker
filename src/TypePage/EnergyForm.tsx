import { useState, type SubmitEvent } from "react";
import LogFormLayout from "./shared/LogFormLayout";
import DateTimePicker from "./shared/DateTimePicker";
import LevelSelector from "./shared/LevelSelector";
import { useLogSubmission } from "./shared/useLogSubmission";
import {
    dateTimeValue,
    localDateTimeValue,
    numberValue,
} from "./shared/formUtils";

const ENERGY_LEVELS = [
    { value: 1, label: "Need to be motionless" },
    { value: 2, label: "Need to lay down" },
    { value: 3, label: "Need to sit down" },
    { value: 4, label: "Could use a rest" },
    { value: 5, label: "More tired than alert" },
    { value: 6, label: "More alert than tired" },
    { value: 7, label: "Up for a walk" },
    { value: 8, label: "Want to stand up" },
    { value: 9, label: "Want to walk" },
    { value: 10, label: "Want to run" },
];

export default function EnergyForm() {
    const [dateTime, setDateTime] = useState(localDateTimeValue);
    const [value, setValue] = useState("5");
    const { saving, error, success, save } = useLogSubmission("energy");

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        void save(() => ({
            dateTime: dateTimeValue(dateTime, "Date and time"),
            value: numberValue(value, "Energy", 1, 1, 10),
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
            <DateTimePicker id="dateTime" value={dateTime} onChange={setDateTime} />
            <LevelSelector
                name="energy"
                value={value}
                options={ENERGY_LEVELS}
                onChange={setValue}
                color="yellow"
            />
        </LogFormLayout>
    );
}
