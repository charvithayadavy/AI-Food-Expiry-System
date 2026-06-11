import React from 'react';

// Custom Donut Chart (Pie representation) for Category Distribution
export const CategoryDonutChart = ({ data }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let accumulatedAngle = 0;

  if (total === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48">
        <p className="text-slate-400 dark:text-slate-500 text-sm">No active items to display</p>
      </div>
    );
  }

  // Pre-defined color map for categories
  const colors = {
    Fruits: '#fbbf24', // Yellow
    Vegetables: '#34d399', // Emerald
    Dairy: '#60a5fa', // Blue
    Meat: '#f87171', // Red
    Snacks: '#a78bfa', // Purple
    Beverages: '#fb7185', // Rose
    Others: '#94a3b8' // Slate
  };

  const chartSegments = data.map((item) => {
    const percentage = (item.value / total) * 100;
    const angle = (item.value / total) * 360;
    const startAngle = accumulatedAngle;
    accumulatedAngle += angle;

    // Calculate coordinates for SVG sector
    const r = 50;
    const cx = 60;
    const cy = 60;
    
    // Polar to Cartesian
    const polarToCartesian = (centerX, centerY, radius, angleInDegrees) => {
      const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
      return {
        x: centerX + radius * Math.cos(angleInRadians),
        y: centerY + radius * Math.sin(angleInRadians)
      };
    };

    const start = polarToCartesian(cx, cy, r, startAngle);
    const end = polarToCartesian(cx, cy, r, startAngle + angle);
    const largeArcFlag = angle <= 180 ? '0' : '1';

    // SVG path for donut section
    const pathData = [
      `M ${start.x} ${start.y}`,
      `A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`
    ].join(' ');

    return {
      path: pathData,
      color: colors[item.name] || '#ccc',
      name: item.name,
      value: item.value,
      percentage: Math.round(percentage)
    };
  });

  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
      <div className="relative w-36 h-36">
        <svg viewBox="0 0 120 120" className="w-full h-full transform -rotate-90">
          <circle cx="60" cy="60" r="50" fill="transparent" stroke="rgba(226, 232, 240, 0.1)" strokeWidth="16" />
          {chartSegments.map((segment, idx) => (
            <path
              key={idx}
              d={segment.path}
              fill="transparent"
              stroke={segment.color}
              strokeWidth="16"
              strokeDasharray={`${(segment.value / total) * 314} 314`}
              strokeDashoffset={-chartSegments.slice(0, idx).reduce((acc, s) => acc + (s.value / total) * 314, 0)}
              className="transition-all duration-300 hover:stroke-[20]"
              style={{ strokeLinecap: 'round' }}
            />
          ))}
          <circle cx="60" cy="60" r="40" className="fill-white dark:fill-slate-900" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-slate-800 dark:text-white">{total}</span>
          <span className="text-xs text-slate-500">Items</span>
        </div>
      </div>
      
      <div className="flex-1 w-full grid grid-cols-2 gap-2">
        {chartSegments.map((seg, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: seg.color }}></span>
            <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">
              {seg.name}: <span className="text-slate-800 dark:text-slate-200">{seg.value} ({seg.percentage}%)</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};


// Custom Area Chart for Expiry Timeline
export const ExpiryTimelineChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48">
        <p className="text-slate-400 dark:text-slate-500 text-sm">No timeline data available</p>
      </div>
    );
  }

  const maxValue = Math.max(...data.map(d => d.count), 4);
  const width = 500;
  const height = 150;
  const padding = 20;

  // Compute points
  const points = data.map((d, index) => {
    const x = padding + (index * (width - 2 * padding)) / (data.length - 1);
    const y = height - padding - (d.count / maxValue) * (height - 2 * padding);
    return { x, y, label: d.label, count: d.count };
  });

  const pathD = points.reduce((acc, p, index) => {
    return index === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
        <defs>
          <linearGradient id="gradient-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        
        {/* Grid lines */}
        {[0, 0.5, 1].map((ratio, idx) => {
          const y = padding + ratio * (height - 2 * padding);
          return (
            <line 
              key={idx} 
              x1={padding} 
              y1={y} 
              x2={width - padding} 
              y2={y} 
              className="stroke-slate-200 dark:stroke-slate-800" 
              strokeDasharray="4 4"
            />
          );
        })}

        {/* Filled Area */}
        <path d={areaD} fill="url(#gradient-area)" />

        {/* Main Line */}
        <path d={pathD} fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

        {/* Data Points */}
        {points.map((p, idx) => (
          <g key={idx} className="group">
            <circle 
              cx={p.x} 
              cy={p.y} 
              r="5" 
              className="fill-white dark:fill-slate-900 stroke-emerald-500 cursor-pointer" 
              strokeWidth="3" 
            />
            {/* Tooltip on Hover */}
            <rect 
              x={p.x - 20} 
              y={p.y - 28} 
              width="40" 
              height="20" 
              rx="4" 
              className="fill-slate-800 dark:fill-slate-100 opacity-0 group-hover:opacity-100 transition-opacity duration-200" 
            />
            <text 
              x={p.x} 
              y={p.y - 14} 
              className="text-[10px] font-bold text-center fill-white dark:fill-slate-850 opacity-0 group-hover:opacity-100 text-anchor-middle transition-opacity duration-200"
              textAnchor="middle"
            >
              {p.count}
            </text>
            
            {/* X Axis Label */}
            <text 
              x={p.x} 
              y={height - 2} 
              className="text-[9px] fill-slate-400 dark:fill-slate-500 font-medium" 
              textAnchor="middle"
            >
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};


// Custom Bar Chart for Consumed vs Wasted
export const WasteBarChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48">
        <p className="text-slate-400 dark:text-slate-500 text-sm">No historical data available</p>
      </div>
    );
  }

  const maxVal = Math.max(...data.map(d => Math.max(d.consumed, d.wasted)), 4);
  const width = 500;
  const height = 180;
  const padding = 25;
  const barWidth = 12;
  const gap = 4;

  const stepX = (width - 2 * padding) / data.length;

  return (
    <div className="w-full">
      <div className="flex justify-end gap-4 mb-2">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 bg-emerald-500 rounded-sm"></span>
          <span className="text-xs text-slate-500">Consumed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 bg-rose-500 rounded-sm"></span>
          <span className="text-xs text-slate-500">Wasted</span>
        </div>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
        {/* Grid lines */}
        {[0, 0.5, 1].map((ratio, idx) => {
          const y = padding + ratio * (height - 2 * padding - 10);
          return (
            <line 
              key={idx} 
              x1={padding} 
              y1={y} 
              x2={width - padding} 
              y2={y} 
              className="stroke-slate-200 dark:stroke-slate-800" 
              strokeDasharray="4 4"
            />
          );
        })}

        {data.map((d, index) => {
          const xCenter = padding + index * stepX + stepX / 2;
          const consumedHeight = ((d.consumed / maxVal) * (height - 2 * padding - 10));
          const wastedHeight = ((d.wasted / maxVal) * (height - 2 * padding - 10));

          const yC = height - padding - consumedHeight;
          const yW = height - padding - wastedHeight;

          return (
            <g key={index}>
              {/* Consumed Bar */}
              <rect
                x={xCenter - barWidth - gap/2}
                y={yC}
                width={barWidth}
                height={consumedHeight}
                className="fill-emerald-500 hover:fill-emerald-600 transition-colors"
                rx="2"
              />
              {/* Wasted Bar */}
              <rect
                x={xCenter + gap/2}
                y={yW}
                width={barWidth}
                height={wastedHeight}
                className="fill-rose-500 hover:fill-rose-600 transition-colors"
                rx="2"
              />
              
              {/* Label */}
              <text 
                x={xCenter} 
                y={height - 5} 
                className="text-[10px] fill-slate-400 dark:fill-slate-500 font-medium" 
                textAnchor="middle"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
