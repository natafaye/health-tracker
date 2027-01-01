import { useEffect, useRef, useState } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faTrash } from "@fortawesome/free-solid-svg-icons"
import clsx from "clsx"
import { COLORS, LOG_TYPE_DATA, type LogType } from "../shared/logTypes"
import type { DayLog } from "./useDayLogs"

const MIN_HOUR_WIDTH = 72
const START_HOUR = 6
const VISIBLE_HOURS = 24 - START_HOUR
const LEFT_INSET = 24
const ICON_SIZE = 36
const LANE_HEIGHT = 44
const SLEEP_BAR_HEIGHT = 32
const SLEEP_LANE_HEIGHT = 36

type IconMarker = {
	log: DayLog
	x: number
	lane: number
}

type SleepBar = {
	log: DayLog
	left: number
	width: number
	lane: number
	clippedStart: boolean
	clippedEnd: boolean
}

function DailyMetricCard({
	type,
	value,
	inactive = false,
}: {
	type: "steps" | "active" | "period"
	value: string
	inactive?: boolean
}) {
	const info = LOG_TYPE_DATA[type]
	return (
		<article
			aria-label={type === "period" ? `Period, cycle day ${value === "—" ? "unavailable" : value}` : `${info.label}: ${value}`}
			className={clsx(
				"flex gap-3 items-center rounded-xl border p-2",
				type === "period"
					? inactive
						? "border-zinc-600 bg-zinc-900/60 text-zinc-400"
						: "border-red-700 bg-red-950/60 text-red-100"
					: type === "steps" || type === "active"
						? clsx("bg-linear-to-br text-white", COLORS[info.color])
						: "border-white/10 bg-white/10 text-zinc-100",
			)}
		>
			<FontAwesomeIcon icon={info.icon} aria-hidden="true" size="lg" />
			<p className="text-lg font-bold sm:text-xl">{value}</p>
		</article>
	)
}

function detailsForEntry(type: LogType, data: Record<string, unknown>) {
	const text = (key: string) =>
		typeof data[key] === "string" ? (data[key] as string) : null
	const number = (key: string) =>
		typeof data[key] === "number" ? (data[key] as number) : null

	switch (type) {
		case "sleep": {
			const hours = number("hours")
			return hours === null ? null : `${hours} hours`
		}
		case "food": {
			const foods = data.foods
			return Array.isArray(foods)
				? foods.filter((food) => typeof food === "string").join(", ")
				: null
		}
		case "hydration": {
			const cups = number("cups")
			return cups === null ? null : `${cups} ${cups === 1 ? "cup" : "cups"}`
		}
		case "exercise": {
			const exerciseType = text("exerciseType")
			const minutes = number("durationMinutes")
			return (
				[exerciseType, minutes === null ? null : `${minutes} min`]
					.filter(Boolean)
					.join(" · ") || null
			)
		}
		case "active": {
			const minutes = number("minutes")
			return minutes === null ? null : `${minutes} active minutes`
		}
		case "steps": {
			const steps = number("steps")
			return steps === null ? null : `${steps.toLocaleString()} steps`
		}
		case "mood": {
			const value = number("value")
			return value === null ? null : `${value} / 5`
		}
		case "energy": {
			const value = number("value")
			return value === null ? null : `${value} / 10`
		}
		case "weight": {
			const pounds = number("pounds")
			return pounds === null ? null : `${pounds} lb`
		}
		case "stool":
		case "event":
			return text("notes")
		case "period":
			return null
	}
}

function timeLabel(date: Date | null) {
	return date?.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) ?? ""
}

function dateTimeLabel(date: Date) {
	return date.toLocaleString(undefined, {
		month: "short",
		day: "numeric",
		hour: "numeric",
		minute: "2-digit",
	})
}

function sleepStartDate(log: DayLog) {
	if (log.data.startAt instanceof Date) {
		return log.data.startAt
	}
	const hours = log.data.hours
	if (log.date && typeof hours === "number") {
		return new Date(log.date.getTime() - hours * 60 * 60 * 1000)
	}
	return null
}

function minuteOfDay(date: Date, dayStart: Date, dayEnd: Date) {
	if (date <= dayStart) {
		return 0
	}
	if (date >= dayEnd) {
		return VISIBLE_HOURS * 60
	}
	return (date.getHours() - START_HOUR) * 60 + date.getMinutes() + date.getSeconds() / 60
}

function hourLabel(hour: number) {
	if (hour === 24) {
		return "12 AM"
	}
	return `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`
}

function makeIconMarkers(logs: DayLog[], hourWidth: number): IconMarker[] {
	const laneRightEdges: number[] = []
	return logs
		.filter((log) => log.type !== "sleep" && log.date && log.date.getHours() >= START_HOUR)
		.map((log) => {
			const date = log.date!
			const x = LEFT_INSET + (
				date.getHours() - START_HOUR
				+ date.getMinutes() / 60
				+ date.getSeconds() / 3600
			) * hourWidth
			const left = x - ICON_SIZE / 2
			let lane = laneRightEdges.findIndex((rightEdge) => left >= rightEdge + 8)
			if (lane === -1) {
				lane = laneRightEdges.length
			}
			laneRightEdges[lane] = left + ICON_SIZE
			return { log, x, lane }
		})
}

function makeSleepBars(logs: DayLog[], selectedDay: string, hourWidth: number): SleepBar[] {
	const dayStart = new Date(`${selectedDay}T00:00:00`)
	const dayEnd = new Date(dayStart)
	dayEnd.setDate(dayEnd.getDate() + 1)
	const timelineStart = new Date(dayStart)
	timelineStart.setHours(START_HOUR, 0, 0, 0)

	const spans = logs
		.filter((log) => log.type === "sleep" && log.date)
		.flatMap((log) => {
			const start = sleepStartDate(log)
			const end = log.date
			if (!start || !end || start >= end || start >= dayEnd || end <= timelineStart) {
				return []
			}
			const clippedStart = start < timelineStart ? timelineStart : start
			const clippedEnd = end > dayEnd ? dayEnd : end
			const startMinute = minuteOfDay(clippedStart, timelineStart, dayEnd)
			const endMinute = minuteOfDay(clippedEnd, timelineStart, dayEnd)
			const left = LEFT_INSET + (startMinute / 60) * hourWidth
			const right = LEFT_INSET + (endMinute / 60) * hourWidth
			return [{
				log,
				left,
				right,
				width: Math.max(3, right - left),
				clippedStart: start < timelineStart,
				clippedEnd: end > dayEnd,
			}]
		})
		.sort((left, right) => left.left - right.left)

	const laneRightEdges: number[] = []
	return spans.map((span) => {
		let lane = laneRightEdges.findIndex((rightEdge) => span.left >= rightEdge + 8)
		if (lane === -1) {
			lane = laneRightEdges.length
		}
		laneRightEdges[lane] = span.right
		return { ...span, lane }
	})
}

function latestRunningTotals(logs: DayLog[]) {
	return (["steps", "active"] as const).flatMap((type) => {
		const entries = logs
			.filter((log) => log.type === type)
			.sort((left, right) => (left.createdAt?.getTime() ?? 0) - (right.createdAt?.getTime() ?? 0))
		const latest = entries.at(-1)
		return latest ? [latest] : []
	})
}

function compareRecentLogs(left: DayLog, right: DayLog) {
	const dateDifference = (right.date?.getTime() ?? 0) - (left.date?.getTime() ?? 0)
	return dateDifference
		|| (right.createdAt?.getTime() ?? 0) - (left.createdAt?.getTime() ?? 0)
}

export default function DayTimeline({
	logs,
	selectedDay,
	cycleDay,
	onDeleteLog,
	deletingLogKey,
	deleteError,
}: {
	logs: DayLog[]
	selectedDay: string
	cycleDay: number | null
	onDeleteLog: (log: DayLog) => void
	deletingLogKey: string | null
	deleteError: string | null
}) {
	const [selectedLogKey, setSelectedLogKey] = useState<string | null>(null)
	const timelineScrollerRef = useRef<HTMLDivElement>(null)
	const hasInitialScrollRef = useRef(false)
	const [containerWidth, setContainerWidth] = useState(0)
	useEffect(() => {
		const scroller = timelineScrollerRef.current
		if (!scroller) {
			return
		}
		const updateContainerWidth = () => setContainerWidth(scroller.clientWidth)
		const observer = new ResizeObserver(updateContainerWidth)
		observer.observe(scroller)
		updateContainerWidth()
		return () => observer.disconnect()
	}, [])
	const hourWidth = Math.max(
		MIN_HOUR_WIDTH,
		(containerWidth - LEFT_INSET * 2) / VISIBLE_HOURS,
	)
	const timelineWidth = LEFT_INSET * 2 + hourWidth * VISIBLE_HOURS
	useEffect(() => {
		const scroller = timelineScrollerRef.current
		if (!scroller || containerWidth === 0 || hasInitialScrollRef.current) {
			return
		}
		hasInitialScrollRef.current = true
		const now = new Date()
		if (now.getHours() < START_HOUR) {
			return
		}
		const currentX = LEFT_INSET + (
			now.getHours() - START_HOUR
			+ now.getMinutes() / 60
			+ now.getSeconds() / 3600
		) * hourWidth
		const maxScroll = scroller.scrollWidth - scroller.clientWidth
		scroller.scrollLeft = Math.max(0, Math.min(
			maxScroll,
			currentX - scroller.clientWidth / 2,
		))
	}, [containerWidth, hourWidth])
	const timedLogs = logs.filter((log) => !log.allDay)
	const iconMarkers = makeIconMarkers(timedLogs, hourWidth)
	const sleepBars = makeSleepBars(timedLogs, selectedDay, hourWidth)
	const iconLaneCount = Math.max(1, ...iconMarkers.map((marker) => marker.lane + 1))
	const sleepLaneCount = Math.max(1, ...sleepBars.map((bar) => bar.lane + 1))
	const axisY = Math.max(72, iconLaneCount * LANE_HEIGHT + 18)
	const sleepTop = axisY - SLEEP_BAR_HEIGHT / 2
	const labelsY = sleepTop + sleepLaneCount * SLEEP_LANE_HEIGHT + 8
	const timelineHeight = labelsY + 20
	const selectedLog = timedLogs.find((log) => `${log.type}-${log.id}` === selectedLogKey)
	const runningTotals = latestRunningTotals(logs)
	const stepsLog = runningTotals.find((log) => log.type === "steps")
	const activeLog = runningTotals.find((log) => log.type === "active")
	const periodDay = logs.some((log) => log.type === "period")
	const stepsValue = typeof stepsLog?.data.steps === "number"
		? stepsLog.data.steps.toLocaleString()
		: "—"
	const activeValue = typeof activeLog?.data.minutes === "number"
		? activeLog.data.minutes.toLocaleString()
		: "—"
	const recentLogs = [...logs].sort(compareRecentLogs)

	return (
		<div className="flex min-h-0 flex-1 flex-col gap-5">
			<section aria-label="Timed health log timeline" className="shrink-0">
				{timedLogs.length === 0 && (
					<p className="mb-2 text-center text-sm text-zinc-300">No timed logs recorded</p>
				)}
				<div
					ref={timelineScrollerRef}
					className="overflow-x-auto overflow-y-hidden overscroll-x-contain pb-2"
				>
					<div className="relative" style={{ width: timelineWidth, height: timelineHeight }}>
						{Array.from({ length: VISIBLE_HOURS / 3 + 1 }, (_, index) => START_HOUR + index * 3).map((hour) => {
							const x = LEFT_INSET + (hour - START_HOUR) * hourWidth
							return (
								<div key={hour}>
									<div
										aria-hidden="true"
										className="absolute top-0 w-px bg-white/5"
										style={{ left: x, height: labelsY - 4 }}
									/>
									<div
										aria-hidden="true"
										className="absolute h-2 w-px bg-white/40"
										style={{ left: x, top: axisY - 3 }}
									/>
									<span
										className="absolute -translate-x-1/2 text-xs text-zinc-400"
										style={{ left: x, top: labelsY }}
									>
										{hourLabel(hour)}
									</span>
								</div>
							)
						})}
						<div
							aria-hidden="true"
							className="absolute h-0.5 rounded-full bg-white/25"
							style={{ left: LEFT_INSET, top: axisY, width: hourWidth * VISIBLE_HOURS }}
						/>
						{iconMarkers.map(({ log, x, lane }) => {
							const info = LOG_TYPE_DATA[log.type]
							const logKey = `${log.type}-${log.id}`
							const isSelected = selectedLogKey === logKey
							const markerTop = lane * LANE_HEIGHT + 8
							const levelValue = (
								log.type === "mood" || log.type === "energy"
							) && typeof log.data.value === "number"
								? log.data.value
								: null
							const levelScale = log.type === "mood" ? 5 : 10
							return (
								<div
									key={logKey}
									className="absolute -translate-x-1/2"
									style={{ left: x, top: markerTop }}
								>
									<div
										aria-hidden="true"
										className="absolute left-1/2 w-px -translate-x-1/2 bg-white/25"
										style={{ top: ICON_SIZE, height: Math.max(0, axisY - markerTop - ICON_SIZE) }}
									/>
									<button
										type="button"
										aria-label={`Show ${info.label} log details${levelValue === null ? "" : `, ${levelValue} out of ${levelScale}`} from ${timeLabel(log.date)}`}
										aria-pressed={isSelected}
										onClick={() => setSelectedLogKey(isSelected ? null : logKey)}
										className={clsx(
											"relative grid p-2 place-items-center rounded-xl border-2 bg-linear-to-br text-lg text-white",
											COLORS[info.color],
											isSelected && "scale-105 ring-2 ring-white ring-offset-2 ring-offset-zinc-800",
										)}
									>
										{levelValue === null ? (
											<FontAwesomeIcon icon={info.icon} aria-hidden="true" />
										) : (
											<span className="flex items-center gap-0.5 whitespace-nowrap leading-none">
												<FontAwesomeIcon icon={info.icon} className="text-[16px]" aria-hidden="true" />
												<span className="font-bold tabular-nums">{levelValue}</span>
											</span>
										)}
									</button>
								</div>
							)
						})}
						{sleepBars.map(({ log, left, width, lane, clippedStart, clippedEnd }) => {
							const info = LOG_TYPE_DATA.sleep
							const logKey = `${log.type}-${log.id}`
							const isSelected = selectedLogKey === logKey
							const hours = typeof log.data.hours === "number" ? log.data.hours : null
							return (
								<button
									key={logKey}
									type="button"
									aria-label={`Show sleep log details, ${hours ?? "unknown"} hours`}
									aria-pressed={isSelected}
									onClick={() => setSelectedLogKey(isSelected ? null : logKey)}
									className={clsx(
										"absolute flex h-8 items-center justify-center overflow-hidden border-2 bg-linear-to-r text-xs font-semibold text-white shadow-md transition-colors hover:brightness-110",
										!clippedStart && "rounded-l-full",
										!clippedEnd && "rounded-r-full",
										COLORS[info.color],
										isSelected && "ring-2 ring-white ring-offset-2 ring-offset-zinc-800",
									)}
									style={{ left, top: sleepTop + lane * SLEEP_LANE_HEIGHT, width }}
								>
									{width >= 100 ? (
										<span className="flex min-w-0 items-center gap-1 px-2">
											<FontAwesomeIcon icon={info.icon} className="shrink-0 text-lg" />
											<span className="truncate">Sleep · {hours ?? "?"}h</span>
										</span>
									) : (
										<FontAwesomeIcon icon={info.icon} className="text-sm" aria-hidden="true" />
									)}
								</button>
							)
						})}
					</div>
				</div>
				{selectedLog && (
					<div aria-live="polite" className="mt-2 rounded-xl border border-white/10 bg-white/10 p-3">
						<div className="flex items-center justify-between gap-3">
							<h3 className="font-semibold">{LOG_TYPE_DATA[selectedLog.type].label}</h3>
							<time className="text-sm text-zinc-300">
								{selectedLog.type === "sleep" && sleepStartDate(selectedLog) && selectedLog.date
									? `${dateTimeLabel(sleepStartDate(selectedLog)!)} – ${dateTimeLabel(selectedLog.date)}`
									: timeLabel(selectedLog.date)}
							</time>
						</div>
						<p className="mt-1 text-sm text-zinc-200">
							{detailsForEntry(selectedLog.type, selectedLog.data) ?? "No additional details"}
						</p>
					</div>
				)}
			</section>

			<section aria-label="Daily metrics" className="shrink-0">
				<div className="grid grid-cols-3 gap-2">
					<DailyMetricCard type="steps" value={stepsValue} />
					<DailyMetricCard type="active" value={activeValue} />
					<DailyMetricCard
						type="period"
						value={cycleDay === null ? "—" : String(cycleDay)}
						inactive={!periodDay}
					/>
				</div>
			</section>

			<section aria-label="Logs for this day" className="flex min-h-0 flex-1 flex-col">
				<h3 className="mb-2 shrink-0 font-semibold text-zinc-100">Logs</h3>
				{deleteError && (
					<p role="alert" className="mb-2 rounded-lg bg-red-950/60 p-2 text-sm text-red-100">
						{deleteError}
					</p>
				)}
				{logs.length === 0 ? (
					<p className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-zinc-400">
						No logs recorded for this day.
					</p>
				) : (
					<ul className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain pr-1">
						{recentLogs.map((log) => {
							const info = LOG_TYPE_DATA[log.type]
							const logKey = `${log.type}-${log.id}`
							const start = log.type === "sleep" ? sleepStartDate(log) : null
							const timestamp = log.type === "sleep" && start && log.date
								? `${timeLabel(start)} – ${timeLabel(log.date)}`
								: log.allDay
									? "All day"
									: timeLabel(log.date)
							const details = log.type === "period"
								? cycleDay === null ? "Period day" : `Cycle day ${cycleDay}`
								: detailsForEntry(log.type, log.data) ?? "No additional details"

							return (
								<li
									key={logKey}
									className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-2"
								>
									<span className={clsx(
										"grid size-9 shrink-0 place-items-center rounded-full border-2 bg-linear-to-br text-white",
										COLORS[info.color],
									)}>
										<FontAwesomeIcon icon={info.icon} aria-hidden="true" />
									</span>
									<div className="min-w-0 flex-1">
										<h4 className="truncate font-medium">{info.label}</h4>
										<p className="wrap-break-word text-sm text-zinc-300">{details}</p>
									</div>
									<time className="shrink-0 self-center whitespace-nowrap text-xs text-zinc-400">
										{timestamp}
									</time>
									<button
										type="button"
										aria-label={`Delete ${info.label} log`}
										disabled={deletingLogKey !== null}
										onClick={() => onDeleteLog(log)}
										className="grid size-9 shrink-0 place-items-center rounded-lg text-red-300 transition hover:bg-red-950/60 hover:text-red-100 disabled:cursor-wait disabled:opacity-50"
									>
										<FontAwesomeIcon icon={faTrash} aria-hidden="true" />
									</button>
								</li>
							)
						})}
					</ul>
				)}
			</section>
		</div>
	)
}
