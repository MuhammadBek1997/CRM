"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { useState } from "react";
import { Calendar, CheckCircle, XCircle, Clock, MinusCircle } from "lucide-react";

interface AttendanceRecord {
  id: number;
  student_id: number;
  group_id: number;
  date: string;
  status: "present" | "absent" | "late" | "excused";
}

const STATUS_MAP = {
  present: { label: "Keldi",    color: "text-green-600 bg-green-50",  icon: CheckCircle },
  absent:  { label: "Kelmadi",  color: "text-red-600 bg-red-50",      icon: XCircle },
  late:    { label: "Kech",     color: "text-yellow-600 bg-yellow-50", icon: Clock },
  excused: { label: "Sababli",  color: "text-gray-600 bg-gray-100",   icon: MinusCircle },
};

export default function AttendancePage() {
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);

  const { data, isLoading } = useQuery<{ total: number; results: AttendanceRecord[] }>({
    queryKey: ["attendance", date],
    queryFn: async () => {
      const res = await api.get("/attendance/", { params: { date } });
      return res.data;
    },
  });

  const stats = {
    present: data?.results.filter((r) => r.status === "present").length ?? 0,
    absent:  data?.results.filter((r) => r.status === "absent").length  ?? 0,
    late:    data?.results.filter((r) => r.status === "late").length    ?? 0,
  };
  const total = data?.results.length ?? 0;
  const rate  = total > 0 ? Math.round((stats.present / total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Davomat</h1>
          <p className="text-gray-500 text-sm mt-1">{formatDate(date)} — {rate}% davomat</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
            Davomat belgilash
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Keldi",   value: stats.present, color: "text-green-600 bg-green-50" },
          { label: "Kelmadi", value: stats.absent,  color: "text-red-600 bg-red-50" },
          { label: "Kech",    value: stats.late,    color: "text-yellow-600 bg-yellow-50" },
        ].map(({ label, value, color }) => (
          <div key={label} className={`rounded-2xl p-4 ${color.split(" ")[1]}`}>
            <p className={`text-2xl font-bold ${color.split(" ")[0]}`}>{value}</p>
            <p className={`text-sm ${color.split(" ")[0]} opacity-80`}>{label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-gray-400">Yuklanmoqda...</div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">O'quvchi</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Guruh</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Sana</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Holat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data?.results.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-12 text-gray-400">
                    <Calendar size={40} className="mx-auto mb-3 opacity-30" />
                    Bu sana uchun davomat mavjud emas
                  </td>
                </tr>
              ) : (
                data?.results.map((record) => {
                  const s = STATUS_MAP[record.status];
                  const Icon = s.icon;
                  return (
                    <tr key={record.id} className="hover:bg-gray-50/50">
                      <td className="px-6 py-4 text-sm font-medium">O'quvchi #{record.student_id}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">Guruh #{record.group_id}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">{formatDate(record.date)}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${s.color}`}>
                          <Icon size={12} />
                          {s.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
