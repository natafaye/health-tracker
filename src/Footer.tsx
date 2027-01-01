import { useAuth } from "./Authorization/useAuth"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faCog, faHome, faUtensils } from "@fortawesome/free-solid-svg-icons"
import { Link } from "react-router-dom"

export default function Footer() {
  const { error } = useAuth()

  return (
    <footer className=" border-zinc-700 bg-zinc-800 p-2 text-white">
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <Link
          to="/"
          aria-label="Dashboard"
          className="flex items-center gap-2 rounded-lg bg-zinc-700 p-3"
        >
          <FontAwesomeIcon icon={faHome} aria-hidden="true" />
        </Link>
        <Link
          to="/meals"
          aria-label="Meals"
          className="flex me-auto items-center gap-2 rounded-lg bg-zinc-700 p-3"
        >
          <FontAwesomeIcon icon={faUtensils} aria-hidden="true" />
        </Link>
        <Link
          to="/settings"
          aria-label="Settings"
          className="flex items-center gap-2 rounded-lg bg-zinc-700 p-3"
        >
          <FontAwesomeIcon icon={faCog} aria-hidden="true" />
        </Link>
      </div>
      {error && <p role="alert" className="mx-auto mt-2 w-full text-sm text-red-200">{error}</p>}
    </footer>
  )
}