import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

export interface ChartConfig {
    chart_type: 'bar' | 'line' | 'pie' | 'area';
    x_key: string;
    y_keys: string[];
    title: string;
    description?: string;
}

export interface AnalyzeResponse {
    analysis: string;
    chart_configs: ChartConfig[];
    datas: any[][];
}

export const analyzeQuestion = async (question: string, signal?: AbortSignal): Promise<AnalyzeResponse> => {
    const response = await axios.post<AnalyzeResponse>(
        `${API_BASE_URL}/analyze`, 
        { question },
        { signal }
    );
    return response.data;
};

export const getTables = async (): Promise<string[]> => {
    const response = await axios.get<string[]>(`${API_BASE_URL}/tables`);
    return response.data;
};
