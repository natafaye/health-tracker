import { useAuth } from "./Authorization/useAuth"

export default function Header() {
  const { error, signOutUser } = useAuth()

  return (
    <header className="bg-zinc-800 p-2 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-special text-xl">Health Tracker</div>
        <div className="flex items-center gap-3">
          <button type="button" onClick={signOutUser} className="rounded bg-zinc-700 text-xs px-3 py-1">
            Sign out
          </button>
        </div>
      </div>
      {error && <p role="alert" className="text-sm text-red-200">{error}</p>}
    </header>
  )
}