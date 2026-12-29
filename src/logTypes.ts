import type { ButtonColor } from "./Button";
import {
    faAnglesUp,
    faBed,
    faBoltLightning,
    faBurger,
    faCalendar,
    faDroplet,
    faGlassWater,
    faPersonRunning,
    faPoop,
    faShoePrints,
    faSmile,
    faWeight,
    type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";

export const ALL_LOG_TYPES: { type: string; icon: IconDefinition; color: ButtonColor }[] = [
    { type: "sleep", icon: faBed, color: "purple" },

    { type: "food", icon: faBurger, color: "blue" },
    { type: "hydration", icon: faGlassWater, color: "blue" },
    { type: "weight", icon: faWeight, color: "blue" },
    { type: "stool", icon: faPoop, color: "blue" },
    
    { type: "event", icon: faCalendar, color: "gray" },

    { type: "exercise", icon: faPersonRunning, color: "green" },
    { type: "steps", icon: faShoePrints, color: "green" },
    { type: "active minutes", icon: faAnglesUp, color: "green" },

    { type: "mood", icon: faSmile, color: "yellow" },
    { type: "energy", icon: faBoltLightning, color: "yellow" },

    { type: "period", icon: faDroplet, color: "red" },
];

export const LOG_TYPES = [
    "sleep",
    "food",
    "hydration",
    "exercise",
    "steps",
    "mood",
    "energy",
    "weight",
    "stool",
    "period",
    "event",
] as const

export type LogType = (typeof LOG_TYPES)[number]

export const LOG_TITLES: Record<LogType, string> = {
    sleep: "Sleep",
    food: "Food",
    hydration: "Hydration",
    exercise: "Exercise",
    steps: "Steps",
    mood: "Mood",
    energy: "Energy",
    weight: "Weight",
    stool: "Stool",
    period: "Period",
    event: "Event",
}

export function isLogType(value: string | undefined): value is LogType {
    return LOG_TYPES.some(type => type === value)
}
