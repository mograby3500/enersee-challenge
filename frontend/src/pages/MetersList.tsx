import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { Meter } from "../types";

const PAGE_LIMIT = 10;

const MetersList = () => {
  const [meters, setMeters] = useState<Meter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalMeters, setTotalMeters] = useState(0);

  const totalPages = useMemo(() => {
    return Math.ceil(totalMeters / PAGE_LIMIT);
  }, [totalMeters]);

  useEffect(() => {
    const fetchMeters = async () => {
      const offset = (currentPage - 1) * PAGE_LIMIT;
      const url = `http://localhost:8001/meters?limit=${PAGE_LIMIT}&offset=${offset}`;

      setLoading(true);
      setError(null);

      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error("Failed to fetch meters data");

        const data = await response.json();

        setMeters(data["meters"] || []);
        setTotalMeters(data["total_count"] || 0);
      } catch (err: any) {
        setError(err.message || "An unknown error occurred.");
        setMeters([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMeters();
  }, [currentPage]);

  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  // Base Tailwind classes for the button appearance
  const baseButtonClasses =
    "px-4 py-2 border rounded-md font-medium text-sm transition-colors";

  // Normal state classes (light gray button with border)
  const normalButtonClasses = `${baseButtonClasses} bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100`;

  // Disabled state classes
  const disabledButtonClasses = `${baseButtonClasses} bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed opacity-70`;

  if (loading && totalMeters === 0)
    return <div className="main-container">Loading...</div>;
  if (error)
    return <div className="main-container text-red-600">Error: {error}</div>;

  if (totalMeters === 0)
    return <div className="main-container">No meters found.</div>;

  const PaginationControls = () => {
    // Conditional classes for previous button
    const prevClasses =
      currentPage === 1 || loading
        ? disabledButtonClasses
        : normalButtonClasses;

    // Conditional classes for next button
    const nextClasses =
      currentPage === totalPages || loading
        ? disabledButtonClasses
        : normalButtonClasses;

    return (
      <div className="flex justify-center items-center gap-4 mt-5">
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1 || loading}
          className={prevClasses}
        >
          &larr; Previous
        </button>

        <span className="font-medium text-gray-600 text-sm">
          Page {currentPage} of {totalPages}
        </span>

        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages || loading}
          className={nextClasses}
        >
          Next &rarr;
        </button>
      </div>
    );
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-5">
        <h2>Meters Overview ({totalMeters} total)</h2>
      </div>

      <div className="card">
        <div className="card-body">
          {loading ? (
            <div className="p-5 text-center">Loading meters...</div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Meter Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Utility Type
                  </th>
                  <th className="relative px-6 py-3"></th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {meters.map((meter) => (
                  <tr key={meter.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">
                        {meter.name}
                      </div>
                      {meter.is_virtual && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 mt-1">
                          Virtual
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="font-medium text-gray-500">
                        {meter.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {meter.utility_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link
                        to={`/meter/${meter.id}`}
                        className="text-blue-600 hover:text-blue-900 font-medium text-sm"
                      >
                        View Details &rarr;
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {totalPages > 1 && <PaginationControls />}
    </div>
  );
};

export default MetersList;
