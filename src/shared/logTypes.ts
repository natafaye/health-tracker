import type { ButtonColor } from "../AddButtons/Button";
import {
  faAnglesUp,
  faBed,
  faBoltLightning,
  faBurger,
  faCalendar,
  faDroplet,
  faGlassWater,
  faPersonRunning,
  faPoop,
  faShoePrints,
  faSmile,
  faWeight,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";

export const LOG_TYPES = [
  "sleep",
  "food",
  "hydration",
  "exercise",
  "steps",
  "active",
  "mood",
  "energy",
  "weight",
  "stool",
  "period",
  "event",
] as const;

export type LogType = (typeof LOG_TYPES)[number];

export function isLogType(value: string | undefined): value is LogType {
  return LOG_TYPES.some((type) => type === value);
}

export const LOG_TYPE_DATA: Record<
  LogType,
  { type: string; label: string; icon: IconDefinition; color: ButtonColor }
> = {
  sleep: { type: "sleep", label: "Sleep", icon: faBed, color: "purple" },

  food: { type: "food", label: "Food", icon: faBurger, color: "blue" },
  hydration: {
    type: "hydration",
    label: "Hydration",
    icon: faGlassWater,
    color: "blue",
  },
  weight: { type: "weight", label: "Weight", icon: faWeight, color: "blue" },
  stool: { type: "stool", label: "Stools", icon: faPoop, color: "blue" },

  event: { type: "event", label: "Events", icon: faCalendar, color: "gray" },

  exercise: {
    type: "exercise",
    label: "Exercise",
    icon: faPersonRunning,
    color: "green",
  },
  steps: { type: "steps", label: "Steps", icon: faShoePrints, color: "green" },
  active: {
    type: "active",
    label: "Active Minutes",
    icon: faAnglesUp,
    color: "green",
  },

  mood: { type: "mood", label: "Mood", icon: faSmile, color: "yellow" },
  energy: {
    type: "energy",
    label: "Energy",
    icon: faBoltLightning,
    color: "yellow",
  },

  period: { type: "period", label: "Period", icon: faDroplet, color: "red" },
};

export const COLORS = {
  red: "from-red-500 to-rose-900 border-red-400",
  yellow: "from-yellow-400 to-yellow-700 border-yellow-300",
  green: "from-lime-400 to-green-800 border-lime-300",
  blue: "from-cyan-400 to-blue-800 border-cyan-300",
  purple: "from-violet-400 to-indigo-800 border-violet-300",
  gray: "from-zinc-300 to-slate-600 border-zinc-200",
};
