"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Payment, PaginatedResponse } from "@/types";
import { formatMoney, MONTHS } from "@/lib/utils";
import { useState } from "react";
import { CreditCard, Plus } from "lucide-react";

const STATUS_MAP: Record<Payment["status"], { label: string; color: string }> = {
  paid:    { label: "To'landi",    color: "bg-green-100 text-green-700" },
  partial: { label: "Qisman",      color: "bg-yellow-100 text-yellow-700" },
  unpaid:  { label: "To'lanmadi",  color: "bg-red-100 text-red-700" },
};

const METHOD_MAP: Record<Payment["method"], string> = {
  cash:     "Naqd",
  card:     "Karta",
  transfer: "O'tkazma",
};

export default function PaymentsPage() {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());
  const [status, setStatus] = useState("all");

  const { data, isLoading } = useQuery<PaginatedResponse<Payment>>({
    queryKey: ["payments", month, year, status],
    queryFn: async () => {
      const res = await api.get("/payments/", {
        params: { month, year, status: status !== "all" ? status : undefined },
      });
      return res.data;
    },
  });

  const totalPaid = data?.results
    .filter((p) => p.status === "paid")
    .reduce((s, p) => s + p.amount, 0) ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">To'lovlar</h1>
          <p className="text-gray-500 text-sm mt-1">
            {MONTHS[month - 1]} {year} — Jami tushum: {formatMoney(totalPaid)}
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
          <Plus size={16} />
          To'lov qo'shish
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {MONTHS.map((m, i) => (
            <option key={i} value={i + 1}>{m}</option>
          ))}
        </select>
        <select
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {[2024, 2025, 2026].map((y) => <option key={y}>{y}</option>)}
        </select>
        <div className="flex gap-2">
          {[
            { value: "all", label: "Barchasi" },
            { value: "paid", label: "To'landi" },
            { value: "unpaid", label: "To'lanmadi" },
            { value: "partial", label: "Qisman" },
          ].map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setStatus(value)}
              className={`px-3 py-2 rounded-lg text-sm transition-colors ${
                status === value ? "bg-blue-600 text-white" : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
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
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Miqdor</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Usul</th>
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Holat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data?.results.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-12 text-gray-400">
                    <CreditCard size={40} className="mx-auto mb-3 opacity-30" />
                    To'lov topilmadi
                  </td>
                </tr>
              ) : (
                data?.results.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      O'quvchi #{payment.student_id}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                      {formatMoney(payment.amount)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {METHOD_MAP[payment.method]}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_MAP[payment.status].color}`}>
                        {STATUS_MAP[payment.status].label}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
