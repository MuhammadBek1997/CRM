"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { DashboardStats } from "@/types";
import { formatMoney, MONTHS } from "@/lib/utils";
import { Users, BookOpen, CreditCard, AlertCircle, Target, TrendingUp } from "lucide-react";

export default function DashboardPage() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const res = await api.get("/dashboard/");
      return res.data;
    },
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-28 bg-white rounded-2xl animate-pulse" />
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: "Faol o'quvchilar",
      value: stats?.total_students ?? 0,
      icon: Users,
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Faol guruhlar",
      value: stats?.active_groups ?? 0,
      icon: BookOpen,
      color: "text-purple-600 bg-purple-50",
    },
    {
      label: `${MONTHS[(stats?.month ?? 1) - 1]} tushumlari`,
      value: formatMoney(stats?.monthly_income ?? 0),
      icon: CreditCard,
      color: "text-green-600 bg-green-50",
    },
    {
      label: "Qarzdorlar",
      value: stats?.debtors_count ?? 0,
      icon: AlertCircle,
      color: "text-red-600 bg-red-50",
    },
    {
      label: "Yangi leadlar",
      value: stats?.new_leads ?? 0,
      icon: Target,
      color: "text-orange-600 bg-orange-50",
    },
    {
      label: "Bugungi davomat",
      value: `${stats?.attendance_rate ?? 0}%`,
      icon: TrendingUp,
      color: "text-teal-600 bg-teal-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">
          {MONTHS[(stats?.month ?? 1) - 1]} {stats?.year} yil
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-2xl p-5 shadow-sm">
            <div className={`inline-flex p-2 rounded-lg ${color}`}>
              <Icon size={20} />
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-3">{value}</p>
            <p className="text-sm text-gray-500 mt-1">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
