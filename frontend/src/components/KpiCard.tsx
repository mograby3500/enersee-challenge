import React from "react";

interface KpiCardProps {
  title: string;
  value: number | string;
  unit: string;
  icon: React.ReactNode;
  color: string;
}

const KpiCard = ({ title, value, unit, icon, color }: KpiCardProps) => (
  <div
    className={`bg-white p-6 rounded-xl border border-gray-100 shadow-sm relative overflow-hidden group hover:border-${color}-200 transition-colors`}
  >
    <div
      className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity`}
    >
      {/* Large background icon decoration */}
      <div
        className={`scale-150 transform translate-x-2 -translate-y-2 text-${color}-600`}
      >
        {icon}
      </div>
    </div>

    <div className="flex items-center gap-3 mb-2">
      <div className={`p-2 rounded-lg bg-${color}-50`}>{icon}</div>
      <span className="text-sm font-medium text-gray-500">{title}</span>
    </div>
    <div className="flex items-baseline gap-1">
      <span className="text-2xl font-bold text-gray-900">{value}</span>
      <span className="text-sm text-gray-400 font-medium">{unit}</span>
    </div>
  </div>
);

export default KpiCard;
