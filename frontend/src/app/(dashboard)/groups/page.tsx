"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Group } from "@/types";
import { formatMoney } from "@/lib/utils";
import { Plus, BookOpen, Users, Clock } from "lucide-react";

const STATUS_MAP: Record<Group["status"], { label: string; color: string }> = {
  active:    { label: "Faol",     color: "bg-green-100 text-green-700" },
  completed: { label: "Tugagan",  color: "bg-gray-100 text-gray-600" },
  paused:    { label: "To'xtatilgan", color: "bg-yellow-100 text-yellow-700" },
};

const DAYS_MAP: Record<Group["week_days"], string> = {
  odd:   "Du, Chor, Jum",
  even:  "Se, Pay, Shan",
  daily: "Har kuni",
};

export default function GroupsPage() {
  const { data, isLoading } = useQuery<{ total: number; results: Group[] }>({
    queryKey: ["groups"],
    queryFn: async () => {
      const res = await api.get("/groups/");
      return res.data;
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Guruhlar</h1>
          <p className="text-gray-500 text-sm mt-1">Jami: {data?.total ?? 0} ta guruh</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
          <Plus size={16} />
          Yangi guruh
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-44 bg-white rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : data?.results.length === 0 ? (
        <div className="bg-white rounded-2xl p-16 text-center">
          <BookOpen size={48} className="mx-auto mb-3 text-gray-300" />
          <p className="text-gray-400">Guruh topilmadi</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.results.map((group) => (
            <div key={group.id} className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                  <BookOpen size={18} className="text-blue-600" />
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_MAP[group.status].color}`}>
                  {STATUS_MAP[group.status].label}
                </span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{group.name}</h3>
              {group.room && (
                <p className="text-xs text-gray-400 mb-3">Xona: {group.room}</p>
              )}
              <div className="space-y-2 pt-3 border-t border-gray-100">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1.5 text-gray-500">
                    <Clock size={13} />
                    {DAYS_MAP[group.week_days]}
                  </div>
                  <span className="font-semibold text-gray-900">{formatMoney(group.price)}</span>
                </div>
                <div className="flex items-center gap-1.5 text-sm text-gray-500">
                  <Users size={13} />
                  Max: {group.max_students} ta
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
