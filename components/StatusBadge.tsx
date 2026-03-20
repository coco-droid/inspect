type State = "bon" | "moyen" | "mauvais" | "endommagé" | "absent";

const labels: Record<State, string> = {
  bon: "Bon",
  moyen: "Moyen",
  mauvais: "Mauvais",
  endommagé: "Endommagé",
  absent: "Absent",
};

export default function StatusBadge({ state }: { state: State }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold state-${state}`}
    >
      {labels[state] ?? state}
    </span>
  );
}
