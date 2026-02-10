import React from 'react';
import {
    BarChart, Bar, LineChart, Line, PieChart, Pie, AreaChart, Area,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';

interface ChartConfig {
    chart_type: 'bar' | 'line' | 'pie' | 'area';
    x_key: string;
    y_keys: string[];
    title: string;
    description?: string;
}

interface ChartRendererProps {
    config: ChartConfig;
    data: any[];
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export const ChartRenderer: React.FC<ChartRendererProps> = ({ config, data }) => {
    const { chart_type, x_key, y_keys, title } = config;

    // Preprocess data to ensure numeric values for y_keys
    const processedData = React.useMemo(() => {
        if (!data) return [];
        return data.map(item => {
            const newItem = { ...item };
            y_keys.forEach(key => {
                const val = newItem[key];
                // Convert string/decimal to number
                if (typeof val === 'string') {
                    // Remove potential currency symbols or commas if any (simple approach)
                    const num = parseFloat(val.replace(/,/g, ''));
                    if (!isNaN(num)) {
                        newItem[key] = num;
                    }
                } else if (typeof val === 'number') {
                    newItem[key] = val; // already a number
                } else if (val === null || val === undefined) {
                    newItem[key] = 0; // default to 0 for nulls in chart
                }
            });
            return newItem;
        });
    }, [data, y_keys]);

    const renderChart = () => {
        switch (chart_type) {
            case 'bar':
                return (
                    <BarChart data={processedData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey={x_key} />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        {y_keys.map((key, index) => (
                            <Bar key={key} dataKey={key} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </BarChart>
                );
            case 'line':
                return (
                    <LineChart data={processedData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey={x_key} />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        {y_keys.map((key, index) => (
                            <Line key={key} type="monotone" dataKey={key} stroke={COLORS[index % COLORS.length]} />
                        ))}
                    </LineChart>
                );
            case 'area':
                return (
                    <AreaChart data={processedData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey={x_key} />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        {y_keys.map((key, index) => (
                            <Area key={key} type="monotone" dataKey={key} stackId="1" stroke={COLORS[index % COLORS.length]} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </AreaChart>
                );
            case 'pie':
                // Pie chart typically uses one value key. If multiple y_keys, we might need multiple pies or just take the first.
                const valueKey = y_keys[0];
                return (
                    <PieChart>
                        <Pie
                            data={processedData}
                            dataKey={valueKey}
                            nameKey={x_key}
                            cx="50%"
                            cy="50%"
                            outerRadius={80}
                            fill="#8884d8"
                            label
                        >
                            {processedData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                    </PieChart>
                );
            default:
                return <div>Unsupported chart type: {chart_type}</div>;
        }
    };

    return (
        <div style={{ width: '100%', height: 400, marginTop: 20 }}>
            <h3>{title}</h3>
            <ResponsiveContainer>
                {renderChart()}
            </ResponsiveContainer>
        </div>
    );
};
