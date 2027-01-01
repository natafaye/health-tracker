import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAngleLeft, faAngleRight } from "@fortawesome/free-solid-svg-icons";
import clsx from "clsx";
import { useAuth } from "../Authorization/useAuth";
import { firebaseConfigError } from "../shared/firebase";
import { LOG_TYPE_DATA } from "../shared/logTypes";
import { localDateValue } from "../TypePage/shared/formUtils";
import DayTimeline from "./DayTimeline";
import { dateFromKey, useDayLogs, type DayLog } from "./useDayLogs";

function localDateKey(date: Date) {
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function cycleDayFor(selectedDay: string, periodStartDate: string | null) {
	if (!periodStartDate) {
		return null;
	}
	const dayNumber = (dateKey: string) => {
		const [year, month, day] = dateKey.split("-").map(Number);
		return Date.UTC(year, month - 1, day) / 86_400_000;
	};
	const cycleDay = dayNumber(selectedDay) - dayNumber(periodStartDate) + 1;
	return Number.isFinite(cycleDay) && cycleDay > 0 ? cycleDay : null;
}

function formatSelectedDay(dateKey: string) {
	return dateFromKey(dateKey).toLocaleDateString(undefined, {
		weekday: "long",
	});
}

export default function DayCard() {
	const { user } = useAuth();
	const today = localDateValue();
	const [selectedDay, setSelectedDay] = useState(today);
	const [retryToken, setRetryToken] = useState(0);
	const [deletingLogKey, setDeletingLogKey] = useState<string | null>(null);
	const [deleteError, setDeleteError] = useState<string | null>(null);
	const requestKey = `${user?.uid ?? "signed-out"}:${selectedDay}:${retryToken}`;
	const result = useDayLogs({ requestKey, selectedDay, user });
	const isCurrentDay = selectedDay === today;
	const isLoading = result.requestKey !== requestKey;
	const cycleDay = cycleDayFor(selectedDay, result.periodStartDate);

	async function deleteLog(log: DayLog) {
		if (!user) {
			setDeleteError("Sign in to delete health logs.");
			return;
		}
		if (!window.confirm(`Delete this ${LOG_TYPE_DATA[log.type].label} log? This cannot be undone.`)) {
			return;
		}

		const logKey = `${log.type}-${log.id}`;
		setDeletingLogKey(logKey);
		setDeleteError(null);
		try {
			const [{ deleteDoc, doc }, { db }] = await Promise.all([
				import("firebase/firestore"),
				import("../shared/firestore"),
			]);
			if (!db) {
				throw new Error(firebaseConfigError ?? "Firebase is not available.");
			}
			await deleteDoc(doc(db, "users", user.uid, `${log.type}_logs`, log.id));
			setRetryToken((value) => value + 1);
		} catch (deleteFailure) {
			setDeleteError(deleteFailure instanceof Error
				? deleteFailure.message
				: "The health log could not be deleted.");
		} finally {
			setDeletingLogKey(null);
		}
	}

	function moveDay(amount: number) {
		setSelectedDay((current) => {
			const next = dateFromKey(current);
			next.setDate(next.getDate() + amount);
			const nextKey = localDateKey(next);
			return nextKey > today ? current : nextKey;
		});
	}

	return (
		<section className="mx-3 mb-3 flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl bg-zinc-800 text-white">
			<div className="flex shrink-0 items-center justify-between p-2 pb-0">
				<button
					type="button"
					aria-label="Show previous day"
					onClick={() => moveDay(-1)}
					className="grid size-9 shrink-0 place-items-center rounded-full bg-white/10 text-xl transition hover:bg-white/25"
				>
					<FontAwesomeIcon icon={faAngleLeft} />
				</button>
				<div className="text-center">
					<h2 className="font-bold text-xl sm:text-2xl">
						{formatSelectedDay(selectedDay)}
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
					type="button"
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

			<div className="flex min-h-0 flex-1 flex-col px-2 pt-4 pb-3">
				{isLoading ? (
					<p className="py-4 text-center text-zinc-300">Loading...</p>
				) : result.error ? (
					<div className="rounded-xl bg-red-950/60 p-4 text-center text-red-100">
						<p role="alert">{result.error}</p>
						<button
							type="button"
							onClick={() => setRetryToken((value) => value + 1)}
							className="mt-3 rounded-lg bg-white/15 px-4 py-2 font-semibold hover:bg-white/25"
						>
							Try again
						</button>
					</div>
				) : (
					<DayTimeline
						key={selectedDay}
						logs={result.logs}
						selectedDay={selectedDay}
						cycleDay={cycleDay}
						onDeleteLog={deleteLog}
						deletingLogKey={deletingLogKey}
						deleteError={deleteError}
					/>
				)}
			</div>
		</section>
	);
}
