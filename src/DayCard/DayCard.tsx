import { useRef, useState } from "react";
import { useAuth } from "../Authorization/useAuth";
import { COLORS, LOG_TYPE_DATA, type LogType } from "../shared/logTypes";
import { localDateValue } from "../TypePage/formUtils";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAngleLeft, faAngleRight } from "@fortawesome/free-solid-svg-icons";
import { dateFromKey, useDayLogs } from "./useDayLogs";
import clsx from "clsx";

function localDateKey(date: Date) {
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function detailsForEntry(type: LogType, data: Record<string, unknown>) {
	const text = (key: string) =>
		typeof data[key] === "string" ? (data[key] as string) : null;
	const number = (key: string) =>
		typeof data[key] === "number" ? (data[key] as number) : null;

	switch (type) {
		case "sleep": {
			const hours = number("hours");
			return hours === null ? null : `${hours} hours`;
		}
		case "food": {
			const foods = data.foods;
			return Array.isArray(foods)
				? foods.filter((food) => typeof food === "string").join(", ")
				: null;
		}
		case "hydration": {
			const cups = number("cups");
			return cups === null ? null : `${cups} ${cups === 1 ? "cup" : "cups"}`;
		}
		case "exercise": {
			const exerciseType = text("exerciseType");
			const minutes = number("durationMinutes");
			return (
				[exerciseType, minutes === null ? null : `${minutes} min`]
					.filter(Boolean)
					.join(" · ") || null
			);
		}
		case "steps": {
			const steps = number("steps");
			return steps === null ? null : `${steps.toLocaleString()} steps`;
		}
		case "mood":
		case "energy": {
			const value = number("value");
			return value === null ? null : `${value} / 5`;
		}
		case "weight": {
			const pounds = number("pounds");
			return pounds === null ? null : `${pounds} lb`;
		}
		case "stool":
		case "event":
			return text("notes");
	}
}

function formatSelectedDay(dateKey: string, today: string) {
	if (dateKey === today) {
		return "Today";
	}
	const yesterday = new Date(dateFromKey(today));
	yesterday.setDate(yesterday.getDate() - 1);
	if (dateKey === localDateKey(yesterday)) {
		return "Yesterday";
	}
	return dateFromKey(dateKey).toLocaleDateString(undefined, {
		weekday: "long",
		month: "long",
		day: "numeric",
		year: "numeric",
	});
}

export default function DayCard() {
	const { user } = useAuth();
	const today = localDateValue();
	const [selectedDay, setSelectedDay] = useState(today);
	const [retryToken, setRetryToken] = useState(0);
	const requestKey = `${user?.uid ?? "signed-out"}:${selectedDay}:${retryToken}`;
	const result = useDayLogs({ requestKey, selectedDay, user });
	const isCurrentDay = selectedDay === today;
	const isLoading = result.requestKey !== requestKey;

	function moveDay(amount: number) {
		setSelectedDay((current) => {
			const next = dateFromKey(current);
			next.setDate(next.getDate() + amount);
			const nextKey = localDateKey(next);
			return nextKey > today ? current : nextKey;
		});
	}

	return (
		<section
			className="mx-3 overflow-hidden rounded-xl bg-zinc-800 text-white"
		>
			<div className="flex items-center justify-between p-2 pb-0">
				<button
					aria-label="Show previous day"
					onClick={() => moveDay(-1)}
					className="grid size-9 shrink-0 place-items-center rounded-full bg-white/10 text-xl transition hover:bg-white/25"
				>
					<FontAwesomeIcon icon={faAngleLeft} />
				</button>
				<div className="text-center">
					<h2 className="font-bold text-xl sm:text-2xl">
						{formatSelectedDay(selectedDay, today)}
					</h2>
					<p className="text-xs">
						{dateFromKey(selectedDay).toLocaleDateString(undefined, {
							month: "long",
							day: "numeric",
							year: "numeric",
						})}
					</p>
				</div>
				<button
					aria-label="Show next day"
					onClick={() => moveDay(1)}
					disabled={isCurrentDay}
					className={clsx(
						"grid size-9 shrink-0 place-items-center rounded-full bg-white/10 text-xl transition hover:bg-white/25",
						"disabled:cursor-not-allowed disabled:opacity-30",
					)}
				>
					<FontAwesomeIcon icon={faAngleRight} />
				</button>
			</div>

			<div className="max-h-[60vh] overflow-y-auto overscroll-contain px-2 pt-4 pb-3">
				{isLoading ? (
					<p className="py-4 text-center text-zinc-300">Loading...</p>
				) : result.logs.length === 0 ? (
					<p className="rounded-2xl bg-white/10 py-4 text-center text-zinc-300">
						No logs on this day
					</p>
				) : (
					<>
						<div className="flex flex-wrap gap-2 font-special">
							<div className="from-lime-600 to-green-700 bg-linear-to-b text-white p-3 rounded-xl flex gap-2 items-center justify-center grow">
								<FontAwesomeIcon icon={LOG_TYPE_DATA["steps"].icon} size="lg" />
								<span className="text-xl">
									{result.logs.filter(log => log.type === "steps").reduce((total, log) => total + Number(log.data.steps), 0)}
								</span>
							</div>
							<div className="from-lime-600 to-green-700 bg-linear-to-b text-white p-3 rounded-xl flex gap-2 items-center justify-center grow">
								<FontAwesomeIcon icon={LOG_TYPE_DATA["active"].icon} size="lg" />
								<span className="text-xl">
									{result.logs.filter(log => log.type === "active").reduce((total, log) => total + Number(log.data.minutes), 0)}
								</span>
							</div>
							<div className="from-violet-500 to-indigo-600 bg-linear-to-b text-white p-3 rounded-xl flex gap-2 items-center justify-center grow">
								<FontAwesomeIcon icon={LOG_TYPE_DATA["sleep"].icon} size="lg" />
								<span className="flex gap-1 items-baseline">
									<span className="text-2xl">{result.logs.filter(log => log.type === "sleep").at(0)?.data.hours as string}</span>
									{result.logs.filter(log => log.type === "sleep").map(log => <span>+&nbsp;{log.data.hours as number}</span>)}
									<span>hours</span>
								</span>
							</div>
							<div className="from-cyan-600 to-blue-700 bg-linear-to-b text-white p-3 rounded-xl flex gap-2 items-center justify-center grow">
								<FontAwesomeIcon icon={LOG_TYPE_DATA["weight"].icon} size="lg" />
								<span className="text-xl">
									{result.logs.filter(log => log.type === "weight").at(-1)?.data.pounds as number || "xx"}
								</span>
							</div>
							<div className="from-cyan-600 to-blue-700 bg-linear-to-b text-white p-3 rounded-xl flex gap-2 items-center justify-center grow">
								<FontAwesomeIcon icon={LOG_TYPE_DATA["period"].icon} size="lg" />
								<span className="text-xl">
									{result.logs.some(log => log.type === "period")}
								</span>
							</div>
						</div>
						<div className="bg-zinc-200 text-zinc-800 p-2 py-4 rounded-xl mt-2 flex flex-col gap-3">
							{result.logs.filter(log => log.type === "exercise").map((log) => (
								<div key={log.id}>
									<FontAwesomeIcon icon={LOG_TYPE_DATA["exercise"].icon} size="xl" className="text-lime-800 pe-1" />
									{log.data.durationMinutes as string} minutes of {log.data.exerciseType as string}
								</div>
							))}
						</div>
						<ol className="space-y-3 bg-zinc-50">
							{result.logs.map((log) => (
								<li
									key={`${log.type}-${log.id}`}
									className={`flex items-start gap-3 rounded-2xl p-3 shadow-sm sm:gap-4 sm:p-4`}
								>
									<span
										className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/80 text-2xl shadow-sm"
										aria-hidden="true"
									>
										<FontAwesomeIcon icon={LOG_TYPE_DATA[log.type].icon} />
									</span>
									<div className="min-w-0 flex-1">
										<div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
											<h3 className="font-bold">
												{LOG_TYPE_DATA[log.type].label}
											</h3>
											<time className="text-xs font-medium opacity-70">
												{log.allDay
													? "All day"
													: (log.date?.toLocaleTimeString(undefined, {
														hour: "numeric",
														minute: "2-digit",
													}) ?? "")}
											</time>
										</div>
										{detailsForEntry(log.type, log.data) && (
											<p className="mt-1 wrap-break-word text-sm opacity-85">
												{detailsForEntry(log.type, log.data)}
											</p>
										)}
									</div>
								</li>
							))}
						</ol>
					</>
				)}
			</div>
		</section>
	);
}
