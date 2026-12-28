import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import Button from "./Button"
import { faBed, faBurger, faCalendar, faDroplet, faGlassWater, faPersonRunning, faPoop, faShoePrints, faSmile, faWeight } from "@fortawesome/free-solid-svg-icons"

const BUTTONS = [
    { type: "sleep", icon: faBed },
    { type: "food", icon: faBurger },
    { type: "hydration", icon: faGlassWater },
    { type: "exercise", icon: faPersonRunning },
    { type: "steps", icon: faShoePrints },
    { type: "mood", icon: faSmile },
    { type: "weight", icon: faWeight },
    { type: "stool", icon: faPoop },
    { type: "period", icon: faDroplet },
    { type: "event", icon: faCalendar },
]

type Props = {}

export default function Buttons({ }: Props) {
    return (
        <div className="m-3 flex flex-wrap gap-2">
            {BUTTONS.map(button => (
                <Button key={button.type} className="grow" aria-label={"add " + button.type}>
                    +<FontAwesomeIcon icon={button.icon} size="lg" />
                </Button>
            ))}
        </div>
    )
}