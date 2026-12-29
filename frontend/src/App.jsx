
import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Rooms from "./pages/Rooms";
import Allocations from "./pages/Allocations";
import Payments from "./pages/Payments";
import Complaints from "./pages/Complaints";

export default function App() {
  const [active, setActive] = useState("Dashboard");

  return (
    <div className="flex min-h-screen bg-[#e8edf5]">
      <Sidebar active={active} setActive={setActive} />

      <main className="flex-1 p-8 min-w-0">
        <Navbar title={active} />

        {active === "Dashboard" && <Dashboard />}
        {active === "Students" && <Students />}
        {active === "Rooms" && <Rooms />}
        {active === "Allocations" && <Allocations />}
        {active === "Payments" && <Payments />}
        {active === "Complaints" && <Complaints />}

        {active !== "Dashboard" && (
          <div className="bg-[#e8edf5] p-10 rounded-2xl shadow-[7px_7px_15px_#c5cad1,-7px_-7px_15px_#ffffff]">
            <h2 className="text-xl font-bold text-gray-800">
              {active} Management
            </h2>
            <p className="text-gray-500 mt-2">
              This module will be implemented next.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
