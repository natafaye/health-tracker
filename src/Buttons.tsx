import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { useNavigate } from "react-router-dom"
import Button from "./Button"
import { faBed, faBoltLightning, faBurger, faCalendar, faDroplet, faGlassWater, faPersonRunning, faPoop, faShoePrints, faSmile, faWeight } from "@fortawesome/free-solid-svg-icons"

const BUTTONS = [
    { type: "sleep", icon: faBed },
    { type: "food", icon: faBurger },
    { type: "hydration", icon: faGlassWater },
    { type: "exercise", icon: faPersonRunning },
    { type: "steps", icon: faShoePrints },
    { type: "mood", icon: faSmile },
    { type: "energy", icon: faBoltLightning },
    { type: "weight", icon: faWeight },
    { type: "stool", icon: faPoop },
    { type: "period", icon: faDroplet },
    { type: "event", icon: faCalendar },
]

type Props = {}

export default function Buttons({ }: Props) {
    const navigate = useNavigate()

    return (
        <div className="m-3 grid grid-cols-4 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {BUTTONS.map(button => (
                <Button key={button.type} size="lg" aria-label={"add " + button.type} onClick={() => navigate(`/${button.type}`)}>
                    +<FontAwesomeIcon icon={button.icon} size="lg" />
                </Button>
            ))}
        </div>
    )
}