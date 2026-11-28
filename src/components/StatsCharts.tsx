"use client";
// Thống kê: Recharts — lượt xem/nhấp theo ngày, top quốc gia, nguồn, thiết bị.
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";

const COLORS = ["#FF5FA2", "#FFD53D", "#2ED296", "#3B4DFF", "#D8CFFF", "#FF8FC7"];

export function DailyChart({ data }: { data: Array<{ date: string; views: number; clicks: number }> }) {
  return (
    <div className="mm-card mm-card-sm h-64 w-full p-4">
      <p className="mb-2 font-bold">Lượt xem & nhấp theo ngày</p>
      <ResponsiveContainer width="100%" height="85%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip />
          <Line type="monotone" dataKey="views" name="Lượt xem" stroke="#FF5FA2" strokeWidth={3} />
          <Line type="monotone" dataKey="clicks" name="Lượt nhấp" stroke="#3B4DFF" strokeWidth={3} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BreakdownBar({ data, title }: { data: Array<{ name: string; value: number }>; title: string }) {
  return (
    <div className="mm-card mm-card-sm h-64 w-full p-4">
      <p className="mb-2 font-bold">{title}</p>
      <ResponsiveContainer width="100%" height="85%">
        <BarChart data={data} layout="vertical">
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Bar dataKey="value" fill="#FF5FA2" radius={[0, 8, 8, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DevicePie({ data }: { data: Array<{ name: string; value: number }> }) {
  return (
    <div className="mm-card mm-card-sm h-64 w-full p-4">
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
