import React from 'react';
import { Table } from 'antd';

interface DataTableProps {
    data: any[];
}

export const DataTable: React.FC<DataTableProps> = ({ data }) => {
    if (!data || data.length === 0) {
        return <div>No data available</div>;
    }

    // Generate columns from the first item keys
    const columns = Object.keys(data[0]).map(key => ({
        title: key,
        dataIndex: key,
        key: key,
    }));

    return (
        <Table 
            dataSource={data} 
            columns={columns} 
            rowKey={(record, index) => index !== undefined ? index.toString() : JSON.stringify(record)} 
            scroll={{ x: true }}
            pagination={{ pageSize: 5 }}
            size="middle"
            bordered
        />
    );
};
