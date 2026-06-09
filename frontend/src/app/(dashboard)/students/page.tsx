"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Student, PaginatedResponse } from "@/types";
import { useState } from "react";
import { Plus, Search, Phone, User } from "lucide-react";

const STATUS_MAP: Record<Student["status"], { label: string; color: string }> = {
  active:    { label: "Faol",       color: "bg-green-100 text-green-700" },
  inactive:  { label: "Nofaol",     color: "bg-gray-100 text-gray-600" },
  graduated: { label: "Bitirdi",    color: "bg-blue-100 text-blue-700" },
  expelled:  { label: "Chiqarildi", color: "bg-red-100 text-red-700" },
};

export default function StudentsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery<PaginatedResponse<Student>>({
    queryKey: ["students", search, page],
    queryFn: async () => {
      const res = await api.get("/students/", { params: { search: search || undefined, page } });
      return res.data;
    },
  });

  const totalPages = data ? Math.ceil(data.total / data.page_size) : 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">O'quvchilar</h1>
          <p className="text-gray-500 text-sm mt-1">
            Jami: {data?.total ?? 0} ta o'quvchi
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
          <Plus size={16} />
          Yangi o'quvchi
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Ism yoki telefon bo'yicha qidirish..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-gray-400">Yuklanmoqda...</div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">#</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Ism Familiya</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Telefon</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Ota-ona telefon</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Holat</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data?.results.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-400">
                    <User size={40} className="mx-auto mb-3 opacity-30" />
                    O'quvchi topilmadi
                  </td>
                </tr>
              ) : (
                data?.results.map((student, i) => (
                  <tr key={student.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {(page - 1) * 20 + i + 1}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold text-xs">
                          {student.full_name[0].toUpperCase()}
                        </div>
                        <span className="font-medium text-gray-900">{student.full_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-sm text-gray-600">
                        <Phone size={13} />
                        {student.phone}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {student.parent_phone ?? "—"}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_MAP[student.status].color}`}>
                        {STATUS_MAP[student.status].label}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button className="text-xs text-blue-600 hover:underline">Ko'rish</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">{data?.total} ta natija</p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-40 hover:bg-gray-50"
              >
                Oldingi
              </button>
              <span className="px-3 py-1.5 text-sm">{page} / {totalPages}</span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-40 hover:bg-gray-50"
              >
                Keyingi
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
