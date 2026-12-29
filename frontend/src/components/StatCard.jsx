
export default function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="bg-[#e8edf5] p-6 rounded-2xl shadow-[7px_7px_15px_#c5cad1,-7px_-7px_15px_#ffffff]">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <h3 className="text-3xl font-bold text-gray-800 mt-3">
            {value}
          </h3>
        </div>

        <div className={`p-4 rounded-xl ${color}`}>
          <Icon size={25} />
        </div>
      </div>
    </div>
  );
}
