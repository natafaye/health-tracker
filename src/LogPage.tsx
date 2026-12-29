import { Navigate, useParams } from "react-router-dom"
import type { ComponentType } from "react"
import EnergyForm from "./log-forms/EnergyForm"
import EventForm from "./log-forms/EventForm"
import ExerciseForm from "./log-forms/ExerciseForm"
import FoodForm from "./log-forms/FoodForm"
import HydrationForm from "./log-forms/HydrationForm"
import MoodForm from "./log-forms/MoodForm"
import PeriodForm from "./log-forms/PeriodForm"
import SleepForm from "./log-forms/SleepForm"
import StepsForm from "./log-forms/StepsForm"
import StoolForm from "./log-forms/StoolForm"
import WeightForm from "./log-forms/WeightForm"
import { isLogType } from "./logTypes"

const FORMS = {
    sleep: SleepForm,
    food: FoodForm,
    hydration: HydrationForm,
    exercise: ExerciseForm,
    steps: StepsForm,
    mood: MoodForm,
    energy: EnergyForm,
    weight: WeightForm,
    stool: StoolForm,
    period: PeriodForm,
    event: EventForm,
} satisfies Record<import("./logTypes").LogType, ComponentType>

export default function LogPage() {
    const { type } = useParams()

    if (!isLogType(type)) {
        return <Navigate to="/" replace />
    }

    const Form = FORMS[type]
    return <Form key={type} />
}
