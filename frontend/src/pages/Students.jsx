
import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, X } from "lucide-react";
import API from "../services/api";

const emptyForm = {
  usn: "",
  student_name: "",
  branch: "",
  phone: "",
  email: ""
};

export default function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch students from MySQL
  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/students");
      setStudents(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load students. Please check the backend server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filteredStudents = students.filter((student) =>
    `${student.usn} ${student.student_name} ${student.branch}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  };

  const openEdit = (student) => {
    setEditingId(student.student_id);
    setForm({
      usn: student.usn,
      student_name: student.student_name,
      branch: student.branch,
      phone: student.phone || "",
      email: student.email || ""
    });
    setError("");
    setShowModal(true);
  };

  // Add or update student
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      if (editingId !== null) {
        await API.put(`/students/${editingId}`, form);
      } else {
        await API.post("/students", form);
      }

      await fetchStudents();
      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to save student. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete student
  const deleteStudent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    try {
      setError("");
      await API.delete(`/students/${id}`);
      await fetchStudents();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to delete student. The student may have related records."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Student Management
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Manage hostel student records.
          </p>
        </div>

        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl shadow-lg hover:bg-blue-700"
        >
          <Plus size={18} /> Add Student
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
          placeholder="Search by name, USN or branch..."
          className="bg-transparent outline-none flex-1 text-gray-700"
        />
      </div>

      <div className="bg-[#e8edf5] rounded-2xl p-5 overflow-x-auto shadow-[7px_7px_15px_#c5cad1,-7px_-7px_15px_#ffffff]">
        <table className="w-full text-left min-w-[750px]">
          <thead>
            <tr className="text-gray-500 text-sm border-b border-gray-300">
              <th className="p-4">USN</th>
              <th className="p-4">Student Name</th>
              <th className="p-4">Branch</th>
              <th className="p-4">Phone</th>
              <th className="p-4">Email</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="text-center p-8 text-gray-500">
                  Loading students...
                </td>
              </tr>
            ) : (
              <>
                {filteredStudents.map((student) => (
                  <tr
                    key={student.student_id}
                    className="border-b border-gray-200 text-sm"
                  >
                    <td className="p-4 font-semibold">{student.usn}</td>
                    <td className="p-4">{student.student_name}</td>
                    <td className="p-4">{student.branch}</td>
                    <td className="p-4">{student.phone || "-"}</td>
                    <td className="p-4">{student.email || "-"}</td>
                    <td className="p-4">
                      <div className="flex gap-3">
                        <button
                          onClick={() => openEdit(student)}
                          className="text-blue-600 hover:text-blue-800"
                          title="Edit student"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          onClick={() => deleteStudent(student.student_id)}
                          className="text-red-500 hover:text-red-700"
                          title="Delete student"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center p-8 text-gray-500">
                      No students found.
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
                {editingId !== null ? "Edit Student" : "Add Student"}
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

            {[
              ["usn", "USN"],
              ["student_name", "Student Name"],
              ["branch", "Branch"],
              ["phone", "Phone"],
              ["email", "Email"]
            ].map(([key, label]) => (
              <input
                key={key}
                required={["usn", "student_name", "branch"].includes(key)}
                type={key === "email" ? "email" : "text"}
                placeholder={label}
                value={form[key]}
                onChange={(e) =>
                  setForm({ ...form, [key]: e.target.value })
                }
                className="w-full p-3 rounded-xl bg-white/70 outline-none border border-gray-200 focus:border-blue-500"
              />
            ))}

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-blue-600 text-white p-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editingId !== null
                  ? "Update Student"
                  : "Save Student"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
