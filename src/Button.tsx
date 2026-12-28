import clsx from "clsx"
import type { HTMLAttributes } from "react"

type Props = {
    variant?: "primary" | "warning"
    size?: "sm" | "md" | "lg"
} & HTMLAttributes<HTMLButtonElement>

export default function Button({ children, variant = "primary", size = "md", className, ...props }: Props) {
    return (
        <button className={clsx(
            className,
            "rounded-2xl aspect-square text-white",
            {"primary": "bg-lime-700", "warning": "bg-yellow-800"}[variant],
            {sm: "text-md p-2", md: "text-lg p-3", lg: "text-xl p-4"}[size]
        )} {...props}>
            {children}
        </button>
    )
}