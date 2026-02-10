import React, { useState, useEffect, useRef } from 'react';
import { Layout, Typography, message, ConfigProvider, List, Card, Button, Drawer, Spin } from 'antd';
import { HistoryOutlined, DeleteOutlined, ClockCircleOutlined, LoadingOutlined } from '@ant-design/icons';
import { InputPanel } from './components/InputPanel';
import { AnalysisResult } from './components/AnalysisResult';
import { analyzeQuestion, AnalyzeResponse } from './api/client';
import './App.css';

const { Header, Content, Footer } = Layout;
const { Title, Text } = Typography;

const HISTORY_KEY = 'analysis_history';

const LOADING_TIPS = [
    "数据正在赶来的路上，请耐心等待...",
    "喝杯咖啡，休息一下，分析结果即将呈现..."
];

const LoadingTip: React.FC = () => {
    const [tip, setTip] = useState(LOADING_TIPS[0]);

    useEffect(() => {
        const interval = setInterval(() => {
            const randomIndex = Math.floor(Math.random() * LOADING_TIPS.length);
            setTip(LOADING_TIPS[randomIndex]);
        }, 3000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div style={{ textAlign: 'center', marginTop: 40 }}>
            <Spin indicator={<LoadingOutlined style={{ fontSize: 36, color: '#1677ff' }} spin />} />
            <div style={{ marginTop: 16, color: '#666', fontSize: 16 }}>
                {tip}
            </div>
        </div>
    );
};

const App: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<AnalyzeResponse | null>(null);
    const [history, setHistory] = useState<string[]>([]);
    const [historyVisible, setHistoryVisible] = useState(false);
    const [currentQuestion, setCurrentQuestion] = useState('');
    const abortControllerRef = useRef<AbortController | null>(null);

    useEffect(() => {
        const savedHistory = localStorage.getItem(HISTORY_KEY);
        if (savedHistory) {
            try {
                setHistory(JSON.parse(savedHistory));
            } catch (e) {
                console.error('Failed to parse history', e);
            }
        }
    }, []);

    const saveHistory = (question: string) => {
        const newHistory = [question, ...history.filter(h => h !== question)].slice(0, 20); // Keep last 20 unique
        setHistory(newHistory);
        localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
    };

    const clearHistory = () => {
        setHistory([]);
        localStorage.removeItem(HISTORY_KEY);
    };

    const deleteHistoryItem = (e: React.MouseEvent, itemToDelete: string) => {
        e.stopPropagation(); // Prevent triggering handleHistoryClick
        const newHistory = history.filter(item => item !== itemToDelete);
        setHistory(newHistory);
        localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
    };

    const handleHistoryClick = (question: string) => {
        setCurrentQuestion(question);
        setHistoryVisible(false);
    };

    const handleAnalyze = async (question: string) => {
        setLoading(true);
        setResult(null);
        saveHistory(question);
        
        // Create new AbortController
        const controller = new AbortController();
        abortControllerRef.current = controller;

        try {
            const response = await analyzeQuestion(question, controller.signal);
            setResult(response);
        } catch (error: any) {
            if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
                message.info('分析已取消');
            } else {
                console.error(error);
                message.error('分析请求失败，请稍后重试');
            }
        } finally {
            setLoading(false);
            abortControllerRef.current = null;
        }
    };

    const handleStop = () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
    };

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#1677ff',
                    borderRadius: 6,
                },
            }}
        >
            <Layout className="layout" style={{ minHeight: '100vh' }}>
                <Header style={{ display: 'flex', alignItems: 'center', padding: '0 24px', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <img 
                            src={require('./assets/i.png')} 
                            alt="Logo" 
                            className="logo" 
                            onError={(e) => {
                                e.currentTarget.style.display = 'none';
                            }}
                        />
                        <Title level={4} style={{ color: 'white', margin: 0, fontWeight: 500 }}>
                            数据智能分析系统
                        </Title>
                    </div>
                    <Button 
                        type="text" 
                        style={{ color: 'white' }} 
                        icon={<HistoryOutlined />} 
                        onClick={() => setHistoryVisible(true)}
                    >
                        历史记录
                    </Button>
                </Header>
                <Content style={{ padding: '24px 50px' }}>
                    <div className="site-layout-content">
                        <div style={{ textAlign: 'center', marginBottom: 40, marginTop: 20 }}>
                            <Title level={2} style={{ marginBottom: 16 }}>智能数据探索与分析</Title>
                            <Text type="secondary" style={{ fontSize: 16 }}>
                                您的专属 AI 数据分析助手，自动探索数据、生成报表与可视化图表
                            </Text>
                        </div>

                        <InputPanel 
                            onAnalyze={handleAnalyze} 
                            onStop={handleStop}
                            loading={loading} 
                            initialQuestion={currentQuestion}
                        />

                        {loading && <LoadingTip />}

                        {result && !loading && <AnalysisResult result={result} />}
                    </div>
                </Content>
                <Footer style={{ textAlign: 'center', color: '#888' }}>
                    数据智能分析系统 ©2026 Created by Wqs
                </Footer>

                <Drawer
                    title="历史查询记录"
                    placement="right"
                    onClose={() => setHistoryVisible(false)}
                    open={historyVisible}
                    extra={
                        <Button type="text" danger icon={<DeleteOutlined />} onClick={clearHistory}>
                            清空
                        </Button>
                    }
                >
                    <List
                        dataSource={history}
                        renderItem={(item) => (
                            <List.Item>
                                <Card 
                                    hoverable 
                                    style={{ width: '100%', cursor: 'pointer' }}
                                    onClick={() => handleHistoryClick(item)}
                                    size="small"
                                >
                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                                        <ClockCircleOutlined style={{ marginTop: 4, color: '#1677ff' }} />
                                        <Text ellipsis={{ tooltip: item }} style={{ flex: 1 }}>
                                            {item}
                                        </Text>
                                        <Button 
                                            type="text" 
                                            size="small" 
                                            icon={<DeleteOutlined />} 
                                            danger
                                            onClick={(e) => deleteHistoryItem(e, item)}
                                        />
                                    </div>
                                </Card>
                            </List.Item>
                        )}
                        locale={{ emptyText: '暂无历史记录' }}
                    />
                </Drawer>
            </Layout>
        </ConfigProvider>
    );
};

export default App;
