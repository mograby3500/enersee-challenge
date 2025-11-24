interface LegendToggleProps {
  label: string;
  color: string;
  active: boolean;
  onClick: () => void;
}

const LegendToggle = ({ label, color, active, onClick }: LegendToggleProps) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all border ${
      active
        ? "bg-gray-50 border-gray-200 text-gray-700 shadow-sm"
        : "bg-transparent border-transparent text-gray-400 hover:bg-gray-50"
    }`}
  >
    <span
      className={`w-3 h-3 rounded-full ${!active && "grayscale opacity-50"}`}
      style={{ backgroundColor: color }}
    />
    <span className={!active ? "line-through" : ""}>{label}</span>
  </button>
);

export default LegendToggle;
