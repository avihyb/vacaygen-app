import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { Lock } from 'lucide-react';

export default function ElevationGraph({ pathData, isPro }) {
  if (!pathData || pathData.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-card rounded-xl border border-gray-800 text-textMain shadow-lg">
        <p>No elevation data available.</p>
      </div>
    );
  }

  const chartData = pathData.map((item, index) => ({
    distance: index,
    elevation: item.elevation ?? item.altitude ?? item[2] ?? 0
  }));

  return (
    <div className="w-full h-full bg-card rounded-xl border border-gray-800 p-4 shadow-lg flex flex-col relative overflow-hidden">
      <h3 className="text-lg font-semibold text-textMain mb-4 z-20 relative">Elevation Profile</h3>
      
      <div className="relative flex-1 min-h-[200px]">
        <div className={`w-full h-full transition-all duration-500 ${!isPro ? 'blur-md opacity-50 select-none pointer-events-none' : ''}`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorElevation" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#45A29E" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#45A29E" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2833" vertical={false} />
              <XAxis dataKey="distance" stroke="#C5C6C7" tick={{ fill: '#C5C6C7', fontSize: 12 }} />
              <YAxis stroke="#C5C6C7" tick={{ fill: '#C5C6C7', fontSize: 12 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1F2833', borderColor: '#45A29E', color: '#66FCF1' }}
                itemStyle={{ color: '#66FCF1' }}
              />
              <Area
                type="monotone"
                dataKey="elevation"
                stroke="#66FCF1"
                fillOpacity={1}
                fill="url(#colorElevation)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {!isPro && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/60 rounded-lg backdrop-blur-[2px]">
            <div className="bg-card/90 border border-gray-700 rounded-2xl p-6 flex flex-col items-center gap-3 shadow-2xl max-w-[80%] text-center">
              <div className="p-3 bg-amber-500/20 text-amber-400 rounded-full">
                <Lock className="w-8 h-8" />
              </div>
              <p className="text-lg font-bold text-white" dir="rtl">
                ניתוח גבהים זמין למשתמשי PRO בלבד
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
