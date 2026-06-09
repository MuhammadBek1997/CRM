"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Lead, PaginatedResponse } from "@/types";
import { formatDate } from "@/lib/utils";
import { useState } from "react";
import { Plus } from "lucide-react";

const STATUS_LABELS: Record<Lead["status"], { label: string; color: string }> = {
  new: { label: "Yangi", color: "bg-blue-100 text-blue-700" },
  contacted: { label: "Bog'lanildi", color: "bg-yellow-100 text-yellow-700" },
  trial: { label: "Sinov darsi", color: "bg-purple-100 text-purple-700" },
  enrolled: { label: "Ro'yxatga olindi", color: "bg-green-100 text-green-700" },
  rejected: { label: "Rad etildi", color: "bg-red-100 text-red-700" },
};

const SOURCE_LABELS: Record<Lead["source"], string> = {
  instagram: "Instagram",
  telegram: "Telegram",
  referral: "Tavsiya",
  walk_in: "To'g'ridan-to'g'ri",
  website: "Sayt",
  other: "Boshqa",
};

export default function LeadsPage() {
  const [status, setStatus] = useState<string>("all");

  const { data, isLoading } = useQuery<PaginatedResponse<Lead>>({
    queryKey: ["leads", status],
    queryFn: async () => {
      const params = status !== "all" ? { status } : {};
      const res = await api.get("/leads/", { params });
      return res.data;
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Leadlar</h1>
          <p className="text-gray-500 text-sm">Yangi ariza va so'rovlar</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
          <Plus size={16} />
          Yangi lead
        </button>
      </div>

      {/* Status filterlari */}
      <div className="flex gap-2 flex-wrap">
        {[{ value: "all", label: "Barchasi" }, ...Object.entries(STATUS_LABELS).map(([v, { label }]) => ({ value: v, label }))].map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setStatus(value)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              status === value
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Jadval */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-gray-400">Yuklanmoqda...</div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
              <tr>
                <th className="text-left px-6 py-4">Ism</th>
                <th className="text-left px-6 py-4">Telefon</th>
                <th className="text-left px-6 py-4">Manba</th>
                <th className="text-left px-6 py-4">Holat</th>
                <th className="text-left px-6 py-4">Sana</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data?.results.map((lead) => (
                <tr key={lead.id} className="hover:bg-gray-50 cursor-pointer">
                  <td className="px-6 py-4 font-medium">{lead.full_name}</td>
                  <td className="px-6 py-4 text-gray-600">{lead.phone}</td>
                  <td className="px-6 py-4 text-gray-600">{SOURCE_LABELS[lead.source]}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_LABELS[lead.status].color}`}>
                      {STATUS_LABELS[lead.status].label}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-sm">{formatDate(lead.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!isLoading && data?.results.length === 0 && (
          <div className="p-8 text-center text-gray-400">Lead topilmadi</div>
        )}
      </div>
    </div>
  );
}
