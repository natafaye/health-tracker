import { Link } from "react-router-dom"
import { useAuth } from "./Authorization/useAuth"
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"

export default function MenuPage() {
    const { signOutUser } = useAuth()

    return (
        <main className="mx-auto my-6 w-full max-w-lg px-6 text-zinc-100">
            <h1 className="mb-6 text-2xl font-semibold">
                <Link to="/" className="text-2xl text-red-300 me-3">
                    <FontAwesomeIcon icon={faArrowLeft} />
                </Link>
                Settings
            </h1>
            <div className="flex flex-col gap-3">
                <button
                    type="button"
                    onClick={() => void signOutUser()}
                    className="rounded-lg bg-red-900 p-3 font-semibold text-white transition hover:bg-red-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
                >
                    Sign out
                </button>
            </div>
        </main>
    )
}
