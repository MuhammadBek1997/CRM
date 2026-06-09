"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useState } from "react";
import { Plus, Search, Phone, GraduationCap } from "lucide-react";

interface Teacher {
  id: number;
  full_name: string;
  phone: string;
  salary_per_student: number;
  salary_percent: number;
  created_at: string;
}

export default function TeachersPage() {
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery<{ total: number; results: Teacher[] }>({
    queryKey: ["teachers", search],
    queryFn: async () => {
      const res = await api.get("/teachers/", { params: { search: search || undefined } });
      return res.data;
    },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">O'qituvchilar</h1>
          <p className="text-gray-500 text-sm mt-1">
            Jami: {data?.total ?? 0} ta o'qituvchi
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
          <Plus size={16} />
          Yangi o'qituvchi
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Ism yoki telefon bo'yicha qidirish..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
      </div>

      {/* Cards grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-36 bg-white rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : data?.results.length === 0 ? (
        <div className="bg-white rounded-2xl p-16 text-center">
          <GraduationCap size={48} className="mx-auto mb-3 text-gray-300" />
          <p className="text-gray-400">O'qituvchi topilmadi</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.results.map((teacher) => (
            <div key={teacher.id} className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600 font-bold text-lg flex-shrink-0">
                  {teacher.full_name[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{teacher.full_name}</p>
                  <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-1">
                    <Phone size={12} />
                    {teacher.phone}
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between text-sm">
                <div>
                  <p className="text-gray-400 text-xs">Foiz</p>
                  <p className="font-semibold text-gray-700">{teacher.salary_percent}%</p>
                </div>
                <div className="text-right">
                  <p className="text-gray-400 text-xs">O'quvchi uchun</p>
                  <p className="font-semibold text-gray-700">
                    {Number(teacher.salary_per_student).toLocaleString()} so'm
                  </p>
                </div>
                <button className="text-xs text-blue-600 hover:underline self-end">
                  Ko'rish
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
