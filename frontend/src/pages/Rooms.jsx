
import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, X } from "lucide-react";
import API from "../services/api";

const emptyForm = {
  room_number: "",
  floor: "",
  capacity: "",
  room_type: "Standard"
};

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch rooms from MySQL
  const fetchRooms = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/rooms");
      setRooms(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load rooms. Please check the backend server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const filteredRooms = rooms.filter((room) =>
    `${room.room_number} ${room.floor} ${room.room_type}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  };

  const openEdit = (room) => {
    setEditingId(room.room_id);
    setForm({
      room_number: room.room_number,
      floor: room.floor,
      capacity: room.capacity,
      room_type: room.room_type || "Standard"
    });
    setError("");
    setShowModal(true);
  };

  // Add or update room
  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = {
      ...form,
      floor: Number(form.floor),
      capacity: Number(form.capacity)
    };

    if (data.capacity < 1) {
      setError("Capacity must be at least 1.");
      return;
    }

    const currentRoom = rooms.find(
      (room) => room.room_id === editingId
    );

    if (
      editingId !== null &&
      data.capacity < currentRoom.occupied_count
    ) {
      setError("Capacity cannot be less than current occupancy.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingId !== null) {
        await API.put(`/rooms/${editingId}`, data);
      } else {
        await API.post("/rooms", data);
      }

      await fetchRooms();

      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to save room. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete room
  const deleteRoom = async (id) => {
    const room = rooms.find((r) => r.room_id === id);

    if (Number(room.occupied_count) > 0) {
      alert("Cannot delete an occupied room.");
      return;
    }

    if (!window.confirm("Delete this room?")) {
      return;
    }

    try {
      setError("");
      await API.delete(`/rooms/${id}`);
      await fetchRooms();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to delete room. It may have related allocation records."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Room Management
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Manage hostel rooms and capacity.
          </p>
        </div>

        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl"
        >
          <Plus size={18} /> Add Room
        </button>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      <div className="bg-[#e8edf5] p-4 rounded-2xl shadow-inner flex items-center gap-3">
        <Search className="text-gray-400" size={20} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search room number, floor or type..."
          className="bg-transparent outline-none flex-1"
        />
      </div>

      <div className="bg-[#e8edf5] rounded-2xl p-5 overflow-x-auto shadow-[7px_7px_15px_#c5cad1,-7px_-7px_15px_#ffffff]">
        <table className="w-full min-w-[750px] text-left">
          <thead>
            <tr className="text-gray-500 text-sm border-b border-gray-300">
              <th className="p-4">Room No.</th>
              <th className="p-4">Floor</th>
              <th className="p-4">Type</th>
              <th className="p-4">Capacity</th>
              <th className="p-4">Occupied</th>
              <th className="p-4">Available</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="text-center p-8 text-gray-500">
                  Loading rooms...
                </td>
              </tr>
            ) : (
              <>
                {filteredRooms.map((room) => (
                  <tr
                    key={room.room_id}
                    className="border-b border-gray-200 text-sm"
                  >
                    <td className="p-4 font-semibold">
                      {room.room_number}
                    </td>
                    <td className="p-4">{room.floor}</td>
                    <td className="p-4">{room.room_type}</td>
                    <td className="p-4">{room.capacity}</td>
                    <td className="p-4">{room.occupied_count}</td>
                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          Number(room.capacity) - Number(room.occupied_count) > 0
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {Number(room.capacity) - Number(room.occupied_count)}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-3">
                        <button
                          onClick={() => openEdit(room)}
                          className="text-blue-600"
                          title="Edit room"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          onClick={() => deleteRoom(room.room_id)}
                          className="text-red-500"
                          title="Delete room"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredRooms.length === 0 && (
                  <tr>
                    <td
                      colSpan="7"
                      className="text-center p-8 text-gray-500"
                    >
                      No rooms found.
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
                {editingId !== null ? "Edit Room" : "Add Room"}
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

            <input
              required
              placeholder="Room Number"
              value={form.room_number}
              onChange={(e) =>
                setForm({ ...form, room_number: e.target.value })
              }
              className="w-full p-3 rounded-xl bg-white/70 outline-none"
            />

            <input
              required
              type="number"
              min="0"
              placeholder="Floor"
              value={form.floor}
              onChange={(e) =>
                setForm({ ...form, floor: e.target.value })
              }
              className="w-full p-3 rounded-xl bg-white/70 outline-none"
            />

            <input
              required
              type="number"
              min="1"
              placeholder="Capacity"
              value={form.capacity}
              onChange={(e) =>
                setForm({ ...form, capacity: e.target.value })
              }
              className="w-full p-3 rounded-xl bg-white/70 outline-none"
            />

            <select
              value={form.room_type}
              onChange={(e) =>
                setForm({ ...form, room_type: e.target.value })
              }
              className="w-full p-3 rounded-xl bg-white/70 outline-none"
            >
              <option>Standard</option>
              <option>Single</option>
              <option>Double</option>
              <option>Triple</option>
              <option>Premium</option>
              <option>Deluxe</option>
            </select>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-blue-600 text-white p-3 rounded-xl font-semibold disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editingId !== null
                  ? "Update Room"
                  : "Save Room"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
