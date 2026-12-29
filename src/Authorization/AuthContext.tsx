import { useEffect, useState, type ReactNode } from "react"
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from "firebase/auth"
import { AuthContext } from "./auth-context"
import { auth, firebaseConfigError } from "../shared/firebase"

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(Boolean(auth))
    const [error, setError] = useState<string | null>(firebaseConfigError)

    useEffect(() => {
        if (!auth) {
            return
        }

        return onAuthStateChanged(
            auth,
            nextUser => {
                setUser(nextUser)
                setLoading(false)
                setError(null)
            },
            authError => {
                setError(authError.message)
                setLoading(false)
            },
        )
    }, [])

    async function signIn(email: string, password: string) {
        if (!auth) {
            setError(firebaseConfigError)
            return
        }

        setError(null)
        try {
            await signInWithEmailAndPassword(auth, email, password)
        } catch (signInError) {
            setError(signInError instanceof Error ? signInError.message : "Sign-in failed.")
        }
    }

    async function signOutUser() {
        if (!auth) {
            setError(firebaseConfigError)
            return
        }

        setError(null)
        try {
            await signOut(auth)
        } catch (signOutError) {
            setError(signOutError instanceof Error ? signOutError.message : "Sign-out failed.")
        }
    }

    return (
        <AuthContext.Provider value={{ user, loading, error, signIn, signOutUser, clearError: () => setError(null) }}>
            {children}
        </AuthContext.Provider>
    )
}
