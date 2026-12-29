import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Button from "../Button";
import { useNavigate } from "react-router-dom";
import { ALL_LOG_TYPES } from "../logTypes";

type Props = {}

export default function AddButtons({ }: Props) {
    const navigate = useNavigate();

    return (
        <div className="m-3 grid grid-cols-6 gap-2 sm:grid-cols-6 md:grid-cols-12">
            {ALL_LOG_TYPES.map((type) => (
                <Button
                    key={type.type}
                    color={type.color}
                    size="lg"
                    aria-label={"add " + type.type}
                    onClick={() => navigate(`/${type.type}`)}
                >
                    <span className="text-md">+</span>
                    <FontAwesomeIcon icon={type.icon} />
                </Button>
            ))}
        </div>
    )
}