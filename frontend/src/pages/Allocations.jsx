
import { useEffect, useState } from "react";
import { Plus, Search, Pencil, X } from "lucide-react";
import API from "../services/api";

const emptyForm = {
  student_id: "",
  room_id: "",
  allocation_date: new Date().toLocaleDateString("en-CA"),
  status: "ACTIVE"
};

// Convert MySQL DATE timestamps into the browser's local date
const formatDate = (value) => {
  if (!value) return "";

  if (typeof value === "string" && !value.includes("T")) {
    return value.slice(0, 10);
  }

  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function Allocations() {
  const [allocations, setAllocations] = useState([]);
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch allocations, students and rooms from MySQL
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [allocationRes, studentRes, roomRes] = await Promise.all([
        API.get("/allocations"),
        API.get("/students"),
        API.get("/rooms")
      ]);

      setAllocations(allocationRes.data);
      setStudents(studentRes.data);
      setRooms(roomRes.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load allocation data. Check the backend server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filtered = allocations.filter((a) =>
    `${a.student_name} ${a.room_number} ${a.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      allocation_date: new Date().toLocaleDateString("en-CA")
    });
    setError("");
    setShowModal(true);
  };

  const openEdit = (a) => {
    setEditingId(a.allocation_id);

    setForm({
      student_id: String(a.student_id),
      room_id: String(a.room_id),
      allocation_date: formatDate(a.allocation_date),
      status: a.status
    });

    setError("");
    setShowModal(true);
  };

  // Create or update allocation
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      if (editingId !== null) {
        // Backend updates allocation status and vacate date.
        await API.put(`/allocations/${editingId}`, {
          status: form.status
        });
      } else {
        // Database triggers validate capacity and duplicate allocations.
        await API.post("/allocations", {
          student_id: Number(form.student_id),
          room_id: Number(form.room_id),
          allocation_date: form.allocation_date,
          status: form.status
        });
      }

      // Refresh all records because triggers update room occupancy.
      await fetchData();

      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to save allocation. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Room Allocations
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Manage student room assignments.
          </p>
        </div>

        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl"
        >
          <Plus size={18} /> New Allocation
        </button>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      <div className="bg-[#e8edf5] p-4 rounded-2xl shadow-inner flex items-center gap-3">
        <Search size={20} className="text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search student, room or status..."
          className="bg-transparent outline-none flex-1"
        />
      </div>

      <div className="bg-[#e8edf5] p-5 rounded-2xl overflow-x-auto shadow-[7px_7px_15px_#c5cad1,-7px_-7px_15px_#ffffff]">
        <table className="w-full min-w-[750px] text-left">
          <thead>
            <tr className="text-gray-500 text-sm border-b border-gray-300">
              <th className="p-4">Student</th>
              <th className="p-4">Room</th>
              <th className="p-4">Allocation Date</th>
              <th className="p-4">Vacate Date</th>
              <th className="p-4">Status</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="text-center p-8 text-gray-500">
                  Loading allocations...
                </td>
              </tr>
            ) : (
              <>
                {filtered.map((a) => (
                  <tr
                    key={a.allocation_id}
                    className="border-b border-gray-200 text-sm"
                  >
                    <td className="p-4 font-semibold">
                      {a.student_name}
                    </td>

                    <td className="p-4">{a.room_number}</td>

                    <td className="p-4">
                      {formatDate(a.allocation_date)}
                    </td>

                    <td className="p-4">
                      {a.vacate_date
                        ? formatDate(a.vacate_date)
                        : "—"}
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          a.status === "ACTIVE"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => openEdit(a)}
                        className="text-blue-600"
                        title="Edit allocation status"
                      >
                        <Pencil size={18} />
                      </button>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      className="text-center p-8 text-gray-500"
                    >
                      No allocations found.
                    </td>
                  </tr>
                )}
              </>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-[#e8edf5] rounded-2xl p-7 w-full max-w-lg shadow-2xl space-y-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold">
                {editingId !== null
                  ? "Edit Allocation"
                  : "New Allocation"}
              </h3>

              <button
                type="button"
                onClick={() => {
                  setShowModal(false);
                  setError("");
                }}
              >
                <X />
              </button>
            </div>

            <select
              required
              value={form.student_id}
              disabled={editingId !== null}
              onChange={(e) =>
                setForm({ ...form, student_id: e.target.value })
              }
              className="w-full p-3 rounded-xl bg-white/70 disabled:opacity-60"
            >
              <option value="">Select Student</option>

              {students.map((s) => (
                <option key={s.student_id} value={s.student_id}>
                  {s.student_name}
                </option>
              ))}
            </select>

            <select
              required
              value={form.room_id}
              disabled={editingId !== null}
              onChange={(e) =>
                setForm({ ...form, room_id: e.target.value })
              }
              className="w-full p-3 rounded-xl bg-white/70 disabled:opacity-60"
            >
              <option value="">Select Room</option>

              {rooms.map((r) => (
                <option key={r.room_id} value={r.room_id}>
                  {r.room_number} ({r.occupied_count}/{r.capacity})
                </option>
              ))}
            </select>

            <input
              required
              type="date"
              value={form.allocation_date}
              disabled={editingId !== null}
              onChange={(e) =>
                setForm({
                  ...form,
                  allocation_date: e.target.value
                })
              }
              className="w-full p-3 rounded-xl bg-white/70 disabled:opacity-60"
            />

            <select
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value })
              }
              className="w-full p-3 rounded-xl bg-white/70"
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="VACATED">VACATED</option>
            </select>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-blue-600 text-white p-3 rounded-xl font-semibold disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Allocation"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
