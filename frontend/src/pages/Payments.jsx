
import { useEffect, useState } from "react";
import { Plus, Search, Pencil, X, IndianRupee } from "lucide-react";
import API from "../services/api";

const emptyForm = {
  student_id: "",
  amount: "",
  payment_date: new Date().toLocaleDateString("en-CA"),
  payment_status: "PENDING"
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

export default function Payments() {
  const [payments, setPayments] = useState([]);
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

      const [paymentRes, studentRes] = await Promise.all([
        API.get("/payments"),
        API.get("/students")
      ]);

      setPayments(paymentRes.data);
      setStudents(studentRes.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load payments. Please check the backend server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalPaid = payments
    .filter((p) => p.payment_status === "PAID")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const filtered = payments.filter((p) =>
    `${p.student_name} ${p.payment_status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      payment_date: new Date().toLocaleDateString("en-CA")
    });
    setShowModal(true);
  };

  const openEdit = (payment) => {
    setEditingId(payment.payment_id);
    setForm({
      student_id: String(payment.student_id),
      amount: String(payment.amount),
      payment_date: formatDate(payment.payment_date),
      payment_status: payment.payment_status
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.student_id || Number(form.amount) <= 0) {
      alert("Select a student and enter a valid amount.");
      return;
    }

    const data = {
      student_id: Number(form.student_id),
      amount: Number(form.amount),
      payment_date: form.payment_date,
      payment_status: form.payment_status
    };

    try {
      setSaving(true);
      setError("");

      if (editingId !== null) {
        await API.put(`/payments/${editingId}`, data);
      } else {
        await API.post("/payments", data);
      }

      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);
      await fetchData();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to save payment. Please try again."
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
            Payment Management
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Track student hostel payments.
          </p>
        </div>

        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl"
        >
          <Plus size={18} /> Add Payment
        </button>
      </div>

      <div className="bg-[#e8edf5] p-6 rounded-2xl shadow-[7px_7px_15px_#c5cad1,-7px_-7px_15px_#ffffff]">
        <p className="text-gray-500 text-sm">Total Payments Collected</p>
        <div className="flex items-center gap-2 mt-2">
          <IndianRupee className="text-green-600" size={28} />
          <h3 className="text-3xl font-bold text-gray-800">
            {totalPaid.toLocaleString("en-IN")}
          </h3>
        </div>
      </div>

      <div className="bg-[#e8edf5] p-4 rounded-2xl shadow-inner flex items-center gap-3">
        <Search size={20} className="text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search student or payment status..."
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
        <table className="w-full min-w-[700px] text-left">
          <thead>
            <tr className="text-gray-500 text-sm border-b border-gray-300">
              <th className="p-4">Student</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Payment Date</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" className="text-center p-8 text-gray-500">
                  Loading payments...
                </td>
              </tr>
            ) : (
              <>
                {filtered.map((p) => (
                  <tr
                    key={p.payment_id}
                    className="border-b border-gray-200 text-sm"
                  >
                    <td className="p-4 font-semibold">{p.student_name}</td>
                    <td className="p-4">
                      ₹{Number(p.amount).toLocaleString("en-IN")}
                    </td>
                    <td className="p-4">{formatDate(p.payment_date)}</td>
                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          p.payment_status === "PAID"
                            ? "bg-green-100 text-green-700"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {p.payment_status}
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => openEdit(p)}
                        className="text-blue-600"
                        title="Edit payment"
                      >
                        <Pencil size={18} />
                      </button>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center p-8 text-gray-500">
                      No payments found.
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
                {editingId !== null ? "Edit Payment" : "Add Payment"}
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
              value={form.student_id}
              onChange={(e) =>
                setForm({ ...form, student_id: e.target.value })
              }
              className="w-full p-3 rounded-xl bg-white/70"
            >
              <option value="">Select Student</option>
              {students.map((s) => (
                <option key={s.student_id} value={s.student_id}>
                  {s.student_name}
                </option>
              ))}
            </select>

            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Amount"
              value={form.amount}
              onChange={(e) =>
                setForm({ ...form, amount: e.target.value })
              }
              className="w-full p-3 rounded-xl bg-white/70"
            />

            <input
              required
              type="date"
              value={form.payment_date}
              onChange={(e) =>
                setForm({ ...form, payment_date: e.target.value })
              }
              className="w-full p-3 rounded-xl bg-white/70"
            />

            <select
              value={form.payment_status}
              onChange={(e) =>
                setForm({ ...form, payment_status: e.target.value })
              }
              className="w-full p-3 rounded-xl bg-white/70"
            >
              <option value="PENDING">PENDING</option>
              <option value="PAID">PAID</option>
            </select>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-blue-600 text-white p-3 rounded-xl font-semibold disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Payment"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
