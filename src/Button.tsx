import clsx from "clsx"
import type { HTMLAttributes } from "react"

export type ButtonColor = "red" | "yellow" | "green" | "blue" | "purple" | "gray"

type Props = {
    color?: ButtonColor
    size?: "sm" | "md" | "lg"
} & HTMLAttributes<HTMLButtonElement>

export default function Button({ children, color = "green", size = "md", className, ...props }: Props) {
    return (
        <button className={clsx(
            className,
            "rounded-2xl aspect-square bg-linear-to-br text-white shadow-lg transition duration-150 hover:brightness-110 active:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current",
            {
                red: "from-red-500 to-rose-900 border-red-400",
                yellow: "from-yellow-400 to-yellow-700 border-yellow-300",
                green: "from-lime-400 to-green-800 border-lime-300",
                blue: "from-cyan-400 to-blue-800 border-cyan-300",
                purple: "from-violet-400 to-indigo-800 border-violet-300",
                gray: "from-zinc-300 to-slate-600 border-zinc-200",
            }[color],
            {sm: "text-md p-2", md: "text-lg p-2", lg: "text-xl p-2"}[size]
        )} {...props}>
            {children}
        </button>
    )
}