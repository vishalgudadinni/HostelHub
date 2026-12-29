
import { useEffect, useState } from "react";
import { Plus, Search, Pencil, X } from "lucide-react";
import API from "../services/api";

const emptyForm = {
  student_id: "",
  complaint_text: "",
  complaint_date: new Date().toLocaleDateString("en-CA"),
  status: "OPEN"
};

const formatDate = (value) => {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function Complaints() {
  const [complaints, setComplaints] = useState([]);
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [complaintRes, studentRes] = await Promise.all([
        API.get("/complaints"),
        API.get("/students")
      ]);

      setComplaints(complaintRes.data);
      setStudents(studentRes.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load complaints. Please check the backend server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filtered = complaints.filter((c) =>
    `${c.student_name} ${c.complaint_text} ${c.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      complaint_date: new Date().toLocaleDateString("en-CA")
    });
    setShowModal(true);
  };

  const openEdit = (complaint) => {
    setEditingId(complaint.complaint_id);
    setForm({
      student_id: String(complaint.student_id),
      complaint_text: complaint.complaint_text,
      complaint_date: formatDate(complaint.complaint_date),
      status: complaint.status
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      editingId === null &&
      (!form.student_id || !form.complaint_text.trim())
    ) {
      alert("Select a student and enter complaint details.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingId !== null) {
        await API.put(`/complaints/${editingId}`, {
          status: form.status
        });
      } else {
        await API.post("/complaints", {
          student_id: Number(form.student_id),
          complaint_text: form.complaint_text.trim(),
          complaint_date: form.complaint_date,
          status: form.status
        });
      }

      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);
      await fetchData();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to save complaint. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const openCount = complaints.filter(
    (c) => c.status === "OPEN"
  ).length;

  const resolvedCount = complaints.filter(
    (c) => c.status === "RESOLVED"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Complaint Management
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Track and manage hostel complaints.
          </p>
        </div>

        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl"
        >
          <Plus size={18} /> Add Complaint
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-[#e8edf5] p-5 rounded-2xl shadow-[5px_5px_12px_#c5cad1,-5px_-5px_12px_#ffffff]">
          <p className="text-gray-500 text-sm">Total Complaints</p>
          <h3 className="text-3xl font-bold mt-2">
            {complaints.length}
          </h3>
        </div>

        <div className="bg-[#e8edf5] p-5 rounded-2xl shadow-[5px_5px_12px_#c5cad1,-5px_-5px_12px_#ffffff]">
          <p className="text-gray-500 text-sm">Open</p>
          <h3 className="text-3xl font-bold text-orange-500 mt-2">
            {openCount}
          </h3>
        </div>

        <div className="bg-[#e8edf5] p-5 rounded-2xl shadow-[5px_5px_12px_#c5cad1,-5px_-5px_12px_#ffffff]">
          <p className="text-gray-500 text-sm">Resolved</p>
          <h3 className="text-3xl font-bold text-green-600 mt-2">
            {resolvedCount}
          </h3>
        </div>
      </div>

      <div className="bg-[#e8edf5] p-4 rounded-2xl shadow-inner flex items-center gap-3">
        <Search size={20} className="text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search complaints..."
          className="bg-transparent outline-none flex-1"
        />
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-xl">
          {error}
          <button
            onClick={fetchData}
            className="ml-3 underline font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      <div className="bg-[#e8edf5] p-5 rounded-2xl overflow-x-auto shadow-[7px_7px_15px_#c5cad1,-7px_-7px_15px_#ffffff]">
        <table className="w-full min-w-[750px] text-left">
          <thead>
            <tr className="text-gray-500 text-sm border-b border-gray-300">
              <th className="p-4">Student</th>
              <th className="p-4">Complaint</th>
              <th className="p-4">Date</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" className="text-center p-8 text-gray-500">
                  Loading complaints...
                </td>
              </tr>
            ) : (
              <>
                {filtered.map((c) => (
                  <tr
                    key={c.complaint_id}
                    className="border-b border-gray-200 text-sm"
                  >
                    <td className="p-4 font-semibold">
                      {c.student_name}
                    </td>

                    <td className="p-4 max-w-xs">
                      {c.complaint_text}
                    </td>

                    <td className="p-4">
                      {formatDate(c.complaint_date)}
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          c.status === "OPEN"
                            ? "bg-orange-100 text-orange-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => openEdit(c)}
                        className="text-blue-600"
                        title="Update complaint status"
                      >
                        <Pencil size={18} />
                      </button>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center p-8 text-gray-500">
                      No complaints found.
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
                {editingId !== null ? "Update Complaint Status" : "Add Complaint"}
              </h3>

              <button
                type="button"
                onClick={() => setShowModal(false)}
              >
                <X />
              </button>
            </div>

            <select
              required
              disabled={editingId !== null}
              value={form.student_id}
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

            <textarea
              required
              rows="4"
              disabled={editingId !== null}
              placeholder="Describe the complaint..."
              value={form.complaint_text}
              onChange={(e) =>
                setForm({ ...form, complaint_text: e.target.value })
              }
              className="w-full p-3 rounded-xl bg-white/70 outline-none disabled:opacity-60"
            />

            <input
              required
              type="date"
              disabled={editingId !== null}
              value={form.complaint_date}
              onChange={(e) =>
                setForm({ ...form, complaint_date: e.target.value })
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
              <option value="OPEN">OPEN</option>
              <option value="RESOLVED">RESOLVED</option>
            </select>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-blue-600 text-white p-3 rounded-xl font-semibold disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Complaint"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
