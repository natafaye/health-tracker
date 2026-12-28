import { useAuth } from "./useAuth"

export default function Header() {
  const { user, error, signOutUser } = useAuth()

  return (
    <header className="bg-cyan-900 p-2 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-special text-3xl">Health Tracker</div>
        <div className="flex items-center gap-3">
          <span>Signed in as: {user?.email ?? "Unknown user"}</span>
          <button type="button" onClick={signOutUser} className="rounded bg-cyan-800 px-3 py-1">
            Sign out
          </button>
        </div>
      </div>
      {error && <p role="alert" className="text-sm text-red-200">{error}</p>}
    </header>
  )
}