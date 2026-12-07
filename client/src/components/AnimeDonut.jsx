import { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Sector } from 'recharts';
import { FaLayerGroup } from 'react-icons/fa';

import '../css/components/AnimeDonut.css';

const COLORS = [
  '#4ADE80', // Completed
  '#38BDF8', // Watching
  '#FB923C', // Incomplete
  '#8B5CF6', // Plan to Watch
  '#FACC15', // On Hold
  '#EF4444' // Dropped
];

const renderActiveShape = (props) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;

  return (
    <Sector
      cx={cx}
      cy={cy}
      innerRadius={innerRadius - 2}
      outerRadius={outerRadius + 8}
      startAngle={startAngle}
      endAngle={endAngle}
      fill={fill}
    />
  );
};

function AnimeDonut({ stats }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const data = [
    {
      name: 'Completed',
      value: stats.completed || 0
    },
    {
      name: 'Watching',
      value: stats.watching || 0
    },
    {
      name: 'Incomplete',
      value: stats.incomplete || 0
    },
    {
      name: 'Plan to Watch',
      value: stats.plan || 0
    },
    {
      name: 'On Hold',
      value: stats.hold || 0
    },
    {
      name: 'Dropped',
      value: stats.dropped || 0
    }
  ];

  return (
    <div className="donut-card">
      <h2>
        <FaLayerGroup className="heading-icon" /> Your Collection
      </h2>

      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              innerRadius={95}
              outerRadius={125}
              paddingAngle={4}
              stroke="none"
              animationDuration={1200}
              activeIndex={activeIndex}
              activeShape={renderActiveShape}
              onMouseEnter={(_, index) => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
            >
              {data.map((entry, index) => {
                const isActive = activeIndex === index;
                return (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index]}
                    opacity={activeIndex === null || isActive ? 1 : 0.45}
                    style={{
                      filter: isActive
                        ? `drop-shadow(0 0 10px ${COLORS[index]}80)`
                        : 'drop-shadow(0 0 0px transparent)',
                      transition: 'filter 0.3s ease, opacity 0.25s ease',
                      cursor: 'pointer'
                    }}
                  />
                );
              })}
            </Pie>

            <Tooltip />
          </PieChart>
        </ResponsiveContainer>

        <div className="chart-center">
          <h1>{stats.total || 0}</h1>
          <span>Total Anime</span>
        </div>
      </div>
    </div>
  );
}

export default AnimeDonut;
