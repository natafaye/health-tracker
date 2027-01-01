import DayCard from "./DayCard/DayCard";
import AddButtons from "./AddButtons/AddButtons";

export default function Dashboard() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0">
        <AddButtons />
      </div>
      <DayCard />
    </div>
  );
}
