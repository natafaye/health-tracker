import { Navigate, useParams } from "react-router-dom"
import type { ComponentType } from "react"
import ActiveForm from "./ActiveForm"
import EnergyForm from "./EnergyForm"
import EventForm from "./EventForm"
import ExerciseForm from "./ExerciseForm"
import FoodForm from "./FoodForm"
import HydrationForm from "./HydrationForm"
import MoodForm from "./MoodForm"
import PeriodForm from "./PeriodForm"
import SleepForm from "./SleepForm"
import StepsForm from "./StepsForm"
import StoolForm from "./StoolForm"
import WeightForm from "./WeightForm"
import { isLogType } from "../shared/logTypes"

const FORMS = {
    sleep: SleepForm,
    food: FoodForm,
    hydration: HydrationForm,
    exercise: ExerciseForm,
    steps: StepsForm,
    active: ActiveForm,
    mood: MoodForm,
    energy: EnergyForm,
    weight: WeightForm,
    stool: StoolForm,
    period: PeriodForm,
    event: EventForm,
} satisfies Record<import("../shared/logTypes").LogType, ComponentType>

export default function TypePage() {
    const { type } = useParams()

    if (!isLogType(type)) {
        return <Navigate to="/" replace />
    }

    const Form = FORMS[type]
    return <Form key={type} />
}
