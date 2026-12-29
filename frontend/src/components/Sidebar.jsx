
import {
  LayoutDashboard,
  Users,
  DoorOpen,
  ClipboardList,
  CreditCard,
  MessageSquare
} from "lucide-react";

import hostelHubLogo from "../assets/hostelhub-icon.png";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Students", icon: Users },
  { name: "Rooms", icon: DoorOpen },
  { name: "Allocations", icon: ClipboardList },
  { name: "Payments", icon: CreditCard },
  { name: "Complaints", icon: MessageSquare }
];

export default function Sidebar({ active, setActive }) {
  return (
    <aside className="w-64 min-h-screen bg-[#e8edf5] p-6 shadow-[8px_8px_20px_#c5cad1,-8px_-8px_20px_#ffffff]">
      
      <div className="flex items-center gap-3 mb-10">
        <img
          src={hostelHubLogo}
          alt="HostelHub Logo"
          className="w-12 h-12 object-contain rounded-xl shadow-md"
        />

        <div>
          <h1 className="font-bold text-lg">HostelHub</h1>
          <p className="text-xs text-gray-500">Management System</p>
        </div>
      </div>

      <p className="text-xs font-semibold text-gray-400 mb-4">
        MAIN MENU
      </p>

      <nav className="space-y-3">
        {menuItems.map(({ name, icon: Icon }) => (
          <button
            key={name}
            onClick={() => setActive(name)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${
              active === name
                ? "bg-blue-600 text-white shadow-lg"
                : "text-gray-600 hover:bg-white"
            }`}
          >
            <Icon size={19} />
            <span className="font-medium">{name}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}
