
import { useEffect, useState } from "react";
import {
  Users,
  DoorOpen,
  CreditCard,
  MessageSquare,
  Clock
} from "lucide-react";

import StatCard from "../components/StatCard";
import API from "../services/api";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/dashboard/stats");
      setStats(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const occupiedBeds = Number(stats?.occupied_beds || 0);
  const totalBeds = Number(stats?.total_beds || 0);

  const occupancy = totalBeds > 0
    ? Math.round((occupiedBeds / totalBeds) * 100)
    : 0;

  const totalPaid = Number(stats?.total_paid || 0);

  const formatCurrency = (amount) =>
    `₹${amount.toLocaleString("en-IN")}`;

  if (loading) {
    return (
      <div className="text-center p-10 text-gray-500">
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 text-red-700 p-5 rounded-xl">
        {error}
        <button
          onClick={fetchStats}
          className="ml-3 underline font-semibold"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-800">
          Dashboard Overview
        </h2>
        <p className="text-gray-500 mt-2">
          Here's what's happening in your hostel today.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard
          title="Total Students"
          value={stats.total_students}
          icon={Users}
          color="bg-blue-100 text-blue-600"
        />

        <StatCard
          title="Total Rooms"
          value={stats.total_rooms}
          icon={DoorOpen}
          color="bg-green-100 text-green-600"
        />

        <StatCard
          title="Payments Collected"
          value={formatCurrency(totalPaid)}
          icon={CreditCard}
          color="bg-purple-100 text-purple-600"
        />

        <StatCard
          title="Open Complaints"
          value={stats.open_complaints}
          icon={MessageSquare}
          color="bg-orange-100 text-orange-600"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-[#e8edf5] p-6 rounded-2xl shadow-[7px_7px_15px_#c5cad1,-7px_-7px_15px_#ffffff]">
          <div className="flex items-center gap-3 mb-6">
            <Clock className="text-blue-600" size={22} />
            <h3 className="font-bold text-xl text-gray-800">
              Current Operations
            </h3>
          </div>

          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-gray-200 pb-4">
              <div>
                <h4 className="font-semibold text-gray-800">
                  Active Allocations
                </h4>
                <p className="text-sm text-gray-500">
                  Students currently assigned to rooms
                </p>
              </div>
              <span className="text-xl font-bold text-blue-600">
                {stats.active_allocations}
              </span>
            </div>

            <div className="flex items-center justify-between border-b border-gray-200 pb-4">
              <div>
                <h4 className="font-semibold text-gray-800">
                  Pending Payments
                </h4>
                <p className="text-sm text-gray-500">
                  Payments awaiting completion
                </p>
              </div>
              <span className="text-xl font-bold text-orange-500">
                {stats.pending_payments}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-gray-800">
                  Open Complaints
                </h4>
                <p className="text-sm text-gray-500">
                  Complaints awaiting resolution
                </p>
              </div>
              <span className="text-xl font-bold text-red-500">
                {stats.open_complaints}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-[#e8edf5] p-6 rounded-2xl shadow-[7px_7px_15px_#c5cad1,-7px_-7px_15px_#ffffff]">
          <h3 className="font-bold text-xl text-gray-800 mb-6">
            Hostel Summary
          </h3>

          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500">Room Occupancy</span>
                <span className="font-bold text-gray-800">
                  {occupancy}%
                </span>
              </div>

              <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-500"
                  style={{ width: `${occupancy}%` }}
                />
              </div>

              <p className="text-xs text-gray-500 mt-2">
                {occupiedBeds} occupied out of {totalBeds} beds
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Payments Collected
              </p>
              <h3 className="text-2xl font-bold text-green-600 mt-2">
                {formatCurrency(totalPaid)}
              </h3>
            </div>

            <div className="pt-4 border-t border-gray-300">
              <p className="text-sm text-gray-500">
                Pending Payments
              </p>
              <h3 className="text-3xl font-bold text-orange-500 mt-2">
                {stats.pending_payments}
              </h3>
            </div>
          </div>
        </div>
      </div>

      <div className="text-right">
        <button
          onClick={fetchStats}
          className="text-sm text-blue-600 hover:underline"
        >
          Refresh Dashboard
        </button>
      </div>
    </div>
  );
}
