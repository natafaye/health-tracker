import clsx from "clsx"

type LevelOption = {
    value: number
    label: string
}

type LevelSelectorProps = {
    name: string
    value: string
    options: readonly LevelOption[]
    onChange: (value: string) => void
    color: "yellow"
}

const selectedClassNames = {
    yellow: "border-yellow-400 bg-yellow-800/60 text-white"
}

export default function LevelSelector({
    name,
    value,
    options,
    onChange,
    color
}: LevelSelectorProps) {
    return (
        <fieldset>
            <div className="flex flex-col gap-1">
                {options.map(option => (
                    <label
                        key={option.value}
                        className={clsx("rounded-lg border p-2 transition-colors flex cursor-pointer items-center gap-3",
                            value === String(option.value)
                                ? selectedClassNames[color]
                                : "border-zinc-600 bg-zinc-900 text-zinc-300 hover:bg-zinc-700",
                        )}
                    >
                        <input
                            className="sr-only"
                            type="radio"
                            name={name}
                            value={option.value}
                            checked={value === String(option.value)}
                            onChange={event => onChange(event.target.value)}
                            required
                        />
                        <span
                            aria-hidden="true"
                            className="text-2xl mb-1 font-bold text-white"
                        >
                            {option.value}
                        </span>
                        <span className="text-md text-zinc-300">
                            {option.label}
                        </span>
                    </label>
                ))}
            </div>
        </fieldset>
    )
}
