import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Button from "./Button";
import { useNavigate } from "react-router-dom";
import { LOG_TYPE_DATA, LOG_TYPES } from "../shared/logTypes";

export default function AddButtons() {
    const navigate = useNavigate();

    return (
        <div className="m-3 grid grid-cols-6 gap-2 sm:grid-cols-6 md:grid-cols-12">
            {LOG_TYPES.map((type) => (
                <Button
                    key={LOG_TYPE_DATA[type].type}
                    color={LOG_TYPE_DATA[type].color}
                    className="max-w-20"
                    size="lg"
                    aria-label={"add " + LOG_TYPE_DATA[type].type}
                    onClick={() => navigate(`/${LOG_TYPE_DATA[type].type}`)}
                >
                    <span className="text-md">+</span>
                    <FontAwesomeIcon icon={LOG_TYPE_DATA[type].icon} />
                </Button>
            ))}
        </div>
    )
}