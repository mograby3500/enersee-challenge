import { format } from "date-fns";
import {
  Activity,
  ArrowDownToLine,
  Building2,
  ChevronDown,
  Sun,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type {
  Building,
  BuildingChartDataPoint,
  BuildingDetails,
} from "../types";

import KpiCard from "../components/KpiCard";
import LegendToggle from "../components/LegendToggle";

const BuildingConsumption = () => {
  // State
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>("");
  const [data, setData] = useState<BuildingDetails | null>(null);
  const [chartData, setChartData] = useState<BuildingChartDataPoint[]>([]);
  const [loading, setLoading] = useState(true);

  // Toggle state for chart lines
  const [visibleLines, setVisibleLines] = useState({
    total: true,
    grid: true,
    solar: true,
    injection: true,
  });

  // 1. Fetch List of Buildings on Mount
  useEffect(() => {
    fetch("http://localhost:8001/buildings")
      .then((res) => res.json())
      .then((data) => {
        const list = data.buildings || [];
        setBuildings(list);
        // Select the first building by default if available
        if (list.length > 0) {
          setSelectedBuildingId(list[0].id.toString());
        } else {
          setLoading(false);
        }
      })
      .catch((err) => console.error("Failed to fetch buildings", err));
  }, []);

  // 2. Fetch Details when a Building is Selected
  useEffect(() => {
    if (!selectedBuildingId) return;

    setLoading(true);
    fetch(`http://localhost:8001/buildings/${selectedBuildingId}/consumption/`)
      .then((res) => res.json())
      .then((apiData: BuildingDetails) => {
        setData(apiData);

        // Merge the 4 arrays into one for the chart
        // We assume the arrays are aligned by index/date for this example
        const merged = apiData.total_consumption.map((item, index) => ({
          timestamp: item.timestamp,
          total: item.energy_use,
          grid: apiData.grid_consumption[index]?.energy_use || 0,
          solar: apiData.solar_consumption[index]?.energy_use || 0,
          injection: apiData.injection_consumption[index]?.energy_use || 0,
        }));

        setChartData(merged);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch building details", err);
        setLoading(false);
      });
  }, [selectedBuildingId]);

  // Format numbers nicely
  const fmt = (n: number) =>
    n?.toLocaleString(undefined, { maximumFractionDigits: 1 });

  // Toggle Logic
  const toggleLine = (key: keyof typeof visibleLines) => {
    setVisibleLines((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10 font-sans text-slate-800">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* TOP BAR: Title & Dropdown */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Building Overview
            </h1>
            <p className="text-gray-500">Monitor energy flows per site</p>
          </div>

          <div className="relative group">
            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={selectedBuildingId}
              onChange={(e) => setSelectedBuildingId(e.target.value)}
              className="pl-10 pr-10 py-2.5 bg-white border border-gray-200 rounded-lg shadow-sm text-gray-700 font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none appearance-none min-w-[250px] cursor-pointer"
            >
              {buildings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        </div>

        {loading ? (
          <div className="h-64 flex items-center justify-center text-gray-400">
            Loading data...
          </div>
        ) : !data ? (
          <div className="text-center py-10">No data available.</div>
        ) : (
          <>
            {/* KPI CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <KpiCard
                title="Total Consumption"
                value={fmt(data.totals.total)}
                unit="kWh"
                icon={<Activity className="text-indigo-600" />}
                color="indigo"
              />
              <KpiCard
                title="Grid Import"
                value={fmt(data.totals.grid)}
                unit="kWh"
                icon={<Zap className="text-blue-600" />}
                color="blue"
              />
              <KpiCard
                title="Solar Production"
                value={fmt(data.totals.solar)}
                unit="kWh"
                icon={<Sun className="text-yellow-600" />}
                color="yellow"
              />
              <KpiCard
                title="Grid Injection"
                value={fmt(data.totals.injection)}
                unit="kWh"
                icon={<ArrowDownToLine className="text-purple-600" />}
                color="purple"
              />
            </div>

            {/* CHART SECTION */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex flex-wrap items-center justify-between mb-6 gap-4">
                <h3 className="text-lg font-bold text-gray-800">
                  Energy Trends
                </h3>

                {/* Custom Legend / Toggles */}
                <div className="flex gap-3 flex-wrap">
                  <LegendToggle
                    label="Total"
                    color="#4f46e5"
                    active={visibleLines.total}
                    onClick={() => toggleLine("total")}
                  />
                  <LegendToggle
                    label="Grid"
                    color="#3b82f6"
                    active={visibleLines.grid}
                    onClick={() => toggleLine("grid")}
                  />
                  <LegendToggle
                    label="Solar"
                    color="#eab308"
                    active={visibleLines.solar}
                    onClick={() => toggleLine("solar")}
                  />
                  <LegendToggle
                    label="Injection"
                    color="#a855f7"
                    active={visibleLines.injection}
                    onClick={() => toggleLine("injection")}
                  />
                </div>
              </div>
              <div className="h-[450px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: 0, bottom: 20 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#f0f0f0"
                    />
                    <XAxis
                      dataKey="timestamp"
                      tickFormatter={(str) => format(new Date(str), "dd MMM")}
                      tick={{ fontSize: 12, fill: "#94a3b8" }}
                      axisLine={false}
                      tickLine={false}
                      dy={10}
                    />
                    <YAxis
                      tick={{ fontSize: 12, fill: "#94a3b8" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "8px",
                        border: "none",
                        boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                      }}
                      labelFormatter={(l) => format(new Date(l), "PPP")}
                    />

                    {visibleLines.total && (
                      <Line
                        type="monotone"
                        dataKey="total"
                        stroke="#4f46e5"
                        strokeWidth={3}
                        dot={false}
                        activeDot={{ r: 6 }}
                      />
                    )}
                    {visibleLines.grid && (
                      <Line
                        type="monotone"
                        dataKey="grid"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        dot={false}
                        strokeDasharray="5 5"
                      />
                    )}
                    {visibleLines.solar && (
                      <Line
                        type="monotone"
                        dataKey="solar"
                        stroke="#eab308"
                        strokeWidth={2}
                        dot={false}
                      />
                    )}
                    {visibleLines.injection && (
                      <Line
                        type="monotone"
                        dataKey="injection"
                        stroke="#a855f7"
                        strokeWidth={2}
                        dot={false}
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default BuildingConsumption;
