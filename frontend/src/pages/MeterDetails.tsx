import { format } from "date-fns";
import { Activity, Droplets, Flame, Server, Share2, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ConsumptionData, Meter } from "../types";

// Helper to pick icons based on category
const getCategoryIcon = (category: string) => {
  switch (category.toLowerCase()) {
    case "electricity":
      return <Zap className="w-5 h-5 text-yellow-500" />;
    case "water":
      return <Droplets className="w-5 h-5 text-blue-500" />;
    case "gas":
      return <Flame className="w-5 h-5 text-orange-500" />;
    default:
      return <Activity className="w-5 h-5 text-gray-500" />;
  }
};

// Custom Tooltip for the Chart
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 border border-gray-100 shadow-xl rounded-lg">
        <p className="text-sm text-gray-500 mb-1">{label}</p>
        <p className="text-lg font-bold text-indigo-600">
          {payload[0].value} <span className="text-xs text-gray-400">kWh</span>
        </p>
      </div>
    );
  }
  return null;
};

const MeterDetails = () => {
  const { id } = useParams<{ id: string }>();
  const [meter, setMeter] = useState<Meter | null>(null);
  const [consumption, setConsumption] = useState<ConsumptionData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [meterRes, consRes] = await Promise.all([
          fetch(`http://localhost:8001/meters/${id}`),
          fetch(`http://localhost:8001/consumption/${id}`),
        ]);

        if (!meterRes.ok) throw new Error("Failed to fetch meter");

        const meterData = await meterRes.json();
        setMeter(meterData.meter);

        if (consRes.ok) {
          const consData = await consRes.json();
          setConsumption(consData.consumption);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 bg-indigo-200 rounded-full mb-4"></div>
          <div className="h-4 w-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!meter)
    return <div className="p-8 text-center text-red-500">Meter not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10 font-sans text-slate-800">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              {getCategoryIcon(meter.category)}
              {meter.name}
            </h1>
          </div>
          <div className="flex gap-2">
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium border ${
                meter.is_virtual
                  ? "bg-purple-50 text-purple-700 border-purple-200"
                  : "bg-gray-100 text-gray-600 border-gray-200"
              }`}
            >
              {meter.is_virtual ? "Virtual Meter" : "Physical Meter"}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-800">
              Consumption Trend
            </h3>
          </div>

          <div className="h-[500px] w-full">
            {consumption.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={consumption}
                  margin={{ top: 10, right: 10, left: 0, bottom: 20 }}
                >
                  <defs>
                    <linearGradient id="colorUsage" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f0f0f0"
                  />
                  <XAxis
                    dataKey="timestamp"
                    tickFormatter={(str) =>
                      format(new Date(str), "yyyy-MM-dd HH:mm")
                    }
                    stroke="#94a3b8"
                    tick={{ fontSize: 11, angle: -45, textAnchor: "end" }}
                    height={80}
                    tickLine={false}
                    axisLine={false}
                    dy={10}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="energy_use"
                    stroke="#6366f1"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorUsage)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400 bg-gray-50 rounded-lg border border-dashed">
                No data available for this period
              </div>
            )}
          </div>
        </div>

        {/* --- SECTION 2: DETAILS GRID (Below Chart) --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Configuration */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">
              Configuration
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-500 text-sm">System ID</span>
                <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded text-gray-700">
                  #{meter.id}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 text-sm">Utility Type</span>
                <span className="font-medium capitalize text-gray-800">
                  {meter.utility_type}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 text-sm">Category</span>
                <span className="font-medium capitalize text-gray-800">
                  {meter.category}
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Virtual Logic (Only renders if virtual) */}
          {meter.is_virtual && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Share2 className="w-4 h-4 text-purple-500" />
                Virtual Formula
              </h3>

              <div className="space-y-4">
                {meter.meter_add && meter.meter_add.length > 0 && (
                  <div>
                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-wide mb-2 block">
                      Adding (+)
                    </span>
                    <ul className="space-y-2">
                      {meter.meter_add.map((childId) => (
                        <li key={childId}>
                          <Link
                            to={`/meter/${childId}`}
                            className="group flex items-center justify-between p-2 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors border border-emerald-100"
                          >
                            <div className="flex items-center gap-2">
                              <Server className="w-4 h-4 text-emerald-600" />
                              <span className="text-sm font-medium text-emerald-900">
                                Meter #{childId}
                              </span>
                            </div>
                            <span className="text-xs text-emerald-600 group-hover:underline">
                              View →
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {meter.meter_sub && meter.meter_sub.length > 0 && (
                  <div>
                    <span className="text-xs font-bold text-rose-600 uppercase tracking-wide mb-2 block">
                      Subtracting (-)
                    </span>
                    <ul className="space-y-2">
                      {meter.meter_sub.map((childId) => (
                        <li key={childId}>
                          <Link
                            to={`/meter/${childId}`}
                            className="group flex items-center justify-between p-2 bg-rose-50 rounded-lg hover:bg-rose-100 transition-colors border border-rose-100"
                          >
                            <div className="flex items-center gap-2">
                              <Server className="w-4 h-4 text-rose-600" />
                              <span className="text-sm font-medium text-rose-900">
                                Meter #{childId}
                              </span>
                            </div>
                            <span className="text-xs text-rose-600 group-hover:underline">
                              View →
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MeterDetails;
