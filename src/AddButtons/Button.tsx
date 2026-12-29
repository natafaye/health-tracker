import clsx from "clsx"
import type { HTMLAttributes } from "react"
import { COLORS } from "../shared/logTypes"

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
            COLORS[color],
            {sm: "text-md p-2", md: "text-lg p-2", lg: "text-xl p-2"}[size]
        )} {...props}>
            {children}
        </button>
    )
}