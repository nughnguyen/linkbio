"use client";
// Thống kê: Recharts — lượt xem/nhấp theo ngày, top quốc gia, nguồn, thiết bị.
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";

const COLORS = ["#7C3AED", "#22D3EE", "#F59E0B", "#10B981", "#EF4444", "#EC4899"];

export function DailyChart({ data }: { data: Array<{ date: string; views: number; clicks: number }> }) {
  return (
    <div className="h-64 w-full border-2 border-black bg-white p-4 shadow-[4px_4px_0_#000]">
      <p className="mb-2 font-bold">Lượt xem & nhấp theo ngày</p>
      <ResponsiveContainer width="100%" height="85%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip />
          <Line type="monotone" dataKey="views" name="Lượt xem" stroke="#7C3AED" strokeWidth={2} />
          <Line type="monotone" dataKey="clicks" name="Lượt nhấp" stroke="#22D3EE" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BreakdownBar({ data, title }: { data: Array<{ name: string; value: number }>; title: string }) {
  return (
    <div className="h-64 w-full border-2 border-black bg-white p-4 shadow-[4px_4px_0_#000]">
      <p className="mb-2 font-bold">{title}</p>
      <ResponsiveContainer width="100%" height="85%">
        <BarChart data={data} layout="vertical">
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Bar dataKey="value" fill="#7C3AED" radius={[0, 8, 8, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DevicePie({ data }: { data: Array<{ name: string; value: number }> }) {
  return (
    <div className="h-64 w-full border-2 border-black bg-white p-4 shadow-[4px_4px_0_#000]">
      <p className="mb-2 font-bold">Thiết bị</p>
      <ResponsiveContainer width="100%" height="85%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" outerRadius={80} label>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
