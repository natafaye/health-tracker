import type { ButtonColor } from "../../AddButtons/Button"

type MetricSliderProps = {
    id: string
    value: number
    min: number
    max: number
    step: number
    color: ButtonColor
    label: "hours" | "cups"
    scaleLabels?: { min: string; max: string }
    onChange: (value: number) => void
}

const colorClassNames = {
    red: "text-red-300 accent-red-500 focus:ring-red-400/50 [&::-webkit-slider-thumb]:bg-red-400 [&::-webkit-slider-thumb]:ring-red-400/30 [&::-moz-range-thumb]:bg-red-400",
    yellow: "text-yellow-300 accent-yellow-500 focus:ring-yellow-400/50 [&::-webkit-slider-thumb]:bg-yellow-400 [&::-webkit-slider-thumb]:ring-yellow-400/30 [&::-moz-range-thumb]:bg-yellow-400",
    green: "text-lime-300 accent-lime-500 focus:ring-lime-400/50 [&::-webkit-slider-thumb]:bg-lime-400 [&::-webkit-slider-thumb]:ring-lime-400/30 [&::-moz-range-thumb]:bg-lime-400",
    blue: "text-cyan-300 accent-cyan-500 focus:ring-cyan-400/50 [&::-webkit-slider-thumb]:bg-cyan-400 [&::-webkit-slider-thumb]:ring-cyan-400/30 [&::-moz-range-thumb]:bg-cyan-400",
    purple: "text-purple-300 accent-purple-500 focus:ring-purple-400/50 [&::-webkit-slider-thumb]:bg-purple-400 [&::-webkit-slider-thumb]:ring-purple-400/30 [&::-moz-range-thumb]:bg-purple-400",
    gray: "text-zinc-300 accent-zinc-400 focus:ring-zinc-400/50 [&::-webkit-slider-thumb]:bg-zinc-300 [&::-webkit-slider-thumb]:ring-zinc-300/30 [&::-moz-range-thumb]:bg-zinc-300",
}

export default function MetricSlider({
    id,
    value,
    min,
    max,
    step,
    color,
    label,
    scaleLabels,
    onChange,
}: MetricSliderProps) {
    return (
        <div className="flex flex-col gap-5">
            <label id={`${id}-label`} htmlFor={id}>
                <span className={`text-3xl font-bold ${colorClassNames[color]}`}>{value} <span className="text-base font-medium text-zinc-300">{label}</span></span>
            </label>
            <input
                id={id}
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                aria-labelledby={`${id}-label`}
                onChange={event => onChange(Number(event.target.value))}
                className={`h-2 w-full cursor-pointer appearance-none rounded-lg bg-zinc-700 focus:outline-none focus:ring-2 [&::-webkit-slider-thumb]:h-7 [&::-webkit-slider-thumb]:w-7 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:ring-4 [&::-moz-range-thumb]:h-7 [&::-moz-range-thumb]:w-7 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:shadow-lg ${colorClassNames[color]}`}
            />
            {scaleLabels && (
                <span className="flex justify-between text-sm text-zinc-400">
                    <span>{scaleLabels.min}</span>
                    <span>{scaleLabels.max}</span>
                </span>
            )}
        </div>
    )
}
