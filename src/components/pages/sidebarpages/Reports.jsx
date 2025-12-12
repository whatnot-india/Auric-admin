import { useState, useEffect } from "react";
import api from "@/lib/axios";
import { API_BASE_URL } from "../../../config/constants";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function Reports() {
  const [ledgers, setLedgers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [open, setOpen] = useState(false);
  const [selectedLedger, setSelectedLedger] = useState(null);

  const [form, setForm] = useState({
    userId: "",
    title: "",
    file: null,
  });

  /* --------------------------------------------
       1️⃣ Fetch customers + ledgers
  --------------------------------------------- */
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const usersRes = await api.get("/api/admin/customers");
    const ledgerRes = await api.get("/api/ledger/all"); // We'll create this route

    setCustomers(usersRes.data);
    setLedgers(ledgerRes.data);
    setLoading(false);
  };

  /* --------------------------------------------
       2️⃣ Open upload drawer
  --------------------------------------------- */
  const openSheet = (ledger = null) => {
    setSelectedLedger(ledger);

    setForm({
      userId: ledger?.user?._id || "",
      title: ledger?.title || "",
      file: null,
    });

    setOpen(true);
  };

  /* --------------------------------------------
       3️⃣ Upload Ledger
  --------------------------------------------- */
  const saveLedger = async (e) => {
    e.preventDefault();

    if (!form.userId || !form.file) {
      return alert("Please select user & upload PDF");
    }

    const data = new FormData();
    data.append("title", form.title);
    data.append("ledger", form.file);

    await api.post(`/api/ledger/upload/${form.userId}`, data);

    alert("Ledger Uploaded Successfully!");
    setOpen(false);
    loadData();
  };

  /* --------------------------------------------
       4️⃣ Delete Ledger
  --------------------------------------------- */
  const deleteLedger = async (id) => {
    if (!confirm("Delete this ledger?")) return;

    await api.delete(`/api/ledger/${id}`);
    setLedgers(ledgers.filter((l) => l._id !== id));
  };

  const filtered = ledgers.filter((l) =>
    l.title.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <p className="p-6">Loading...</p>;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm">

      {/* ---------------- Header ---------------- */}
      <div className="flex justify-between mb-6">
        <h2 className="text-xl font-semibold">Ledgers</h2>

        <Button onClick={() => openSheet()}>
          Upload Ledger
        </Button>
      </div>

      {/* ---------------- Search ---------------- */}
      <Input
        placeholder="Search ledger title..."
        className="w-64 mb-4"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* ---------------- Table ---------------- */}
      <div className="border rounded-md overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>PDF</TableHead>
              <TableHead className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filtered.map((l) => (
              <TableRow key={l._id} className="hover:bg-gray-50">

                <TableCell>{l.user?.name}</TableCell>

                <TableCell>{l.title}</TableCell>

                <TableCell>
                  {new Date(l.createdAt).toLocaleDateString()}
                </TableCell>

                <TableCell>
                  <a
                    href={`${API_BASE_URL}${l.fileUrl}`}
                    className="text-blue-600 underline"
                    target="_blank"
                  >
                    Download PDF
                  </a>
                </TableCell>

                <TableCell className="text-center">
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteLedger(l._id)}
                  >
                    Delete
                  </Button>
                </TableCell>

              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* ---------------- Sheet (Upload Drawer) ---------------- */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-[500px] p-6">
          <SheetHeader>
            <SheetTitle>Upload Ledger</SheetTitle>
          </SheetHeader>

          <form onSubmit={saveLedger} className="space-y-4 mt-6">

            {/* Customer */}
            <div>
              <Label>Select Customer</Label>
              <select
                className="border rounded p-2 w-full"
                value={form.userId}
                onChange={(e) => setForm({ ...form, userId: e.target.value })}
                required
              >
                <option value="">Choose User</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.email})
                  </option>
                ))}
              </select>
            </div>

            {/* Title */}
            <div>
              <Label>Title</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Ledger Title"
                required
              />
            </div>

            {/* File */}
            <div>
              <Label>Upload PDF</Label>
              <Input
                type="file"
                accept="application/pdf"
                onChange={(e) =>
                  setForm({ ...form, file: e.target.files[0] })
                }
                required
              />
            </div>

            <Button type="submit" className="w-full">
              Upload Ledger
            </Button>

            <SheetClose asChild>
              <Button variant="ghost" className="w-full mt-2">
                Cancel
              </Button>
            </SheetClose>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
