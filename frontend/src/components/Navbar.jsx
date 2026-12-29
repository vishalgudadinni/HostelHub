
import { Bell, Search } from "lucide-react";

export default function Navbar({ title }) {
  return (
    <header className="flex items-center justify-between mb-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
        <p className="text-sm text-gray-500 mt-1">
          Welcome to HostelHub Management
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center bg-[#e8edf5] rounded-xl px-4 py-3 shadow-inner">
          <Search size={18} className="text-gray-400" />
          <input
            placeholder="Search..."
            className="bg-transparent outline-none ml-2 w-36 text-sm"
          />
        </div>

        <button className="p-3 rounded-xl bg-[#e8edf5] shadow-md">
          <Bell size={20} className="text-gray-600" />
        </button>

        <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
          V
        </div>
      </div>
    </header>
  );
}
