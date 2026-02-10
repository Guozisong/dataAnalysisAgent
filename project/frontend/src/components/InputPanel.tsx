import React, { useState, useEffect } from 'react';
import { Button, Input, Card, message } from 'antd';
import { SearchOutlined, StopOutlined, CloseCircleFilled } from '@ant-design/icons';
import { getTables } from '../api/client';

const { TextArea } = Input;

interface InputPanelProps {
    onAnalyze: (question: string) => void;
    onStop?: () => void;
    loading: boolean;
    initialQuestion?: string;
}

export const InputPanel: React.FC<InputPanelProps> = ({ onAnalyze, onStop, loading, initialQuestion }) => {
    const [question, setQuestion] = useState('');
    const [hoverClear, setHoverClear] = useState(false);
    const [tables, setTables] = useState<string[]>([]);

    useEffect(() => {
        if (initialQuestion) {
            setQuestion(initialQuestion);
        }
    }, [initialQuestion]);

    useEffect(() => {
        const fetchTables = async () => {
            try {
                const tableList = await getTables();
                setTables(tableList);
            } catch (error) {
                console.error("Failed to fetch tables", error);
            }
        };
        fetchTables();
    }, []);

    const handleSubmit = () => {
        const trimmedQuestion = question.trim();
        if (!trimmedQuestion) return;

        // Validation: Check if the question contains at least one table name
        const hasTableName = tables.some(table => trimmedQuestion.includes(table));
        
        if (!hasTableName) {
            message.warning('您的提问中未包含具体的表名，请检查后重试。');
            return;
        }

        onAnalyze(trimmedQuestion);
    };

    const handleClear = () => {
        setQuestion('');
    };

    return (
        <Card bordered={false} style={{ maxWidth: 800, margin: '0 auto', boxShadow: 'none' }}>
            <div style={{ position: 'relative' }}>
                <TextArea 
                    rows={3} 
                    placeholder="请输入分析请求，例如：“基于表**分析近一周的**”" 
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    disabled={loading}
                    style={{ 
                        paddingRight: 100, 
                        resize: 'none', 
                        borderRadius: 8,
                        padding: '12px 16px',
                        fontSize: 16,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                    }}
                />
                
                {question && !loading && (
                    <div
                        onClick={handleClear}
                        onMouseEnter={() => setHoverClear(true)}
                        onMouseLeave={() => setHoverClear(false)}
                        style={{
                            position: 'absolute',
                            right: 12,
                            top: 12,
                            cursor: 'pointer',
                            color: hoverClear ? 'rgba(0, 0, 0, 0.45)' : 'rgba(0, 0, 0, 0.25)',
                            transition: 'color 0.3s',
                            zIndex: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                        title="清空内容"
                    >
                        <CloseCircleFilled style={{ fontSize: 16 }} />
                    </div>
                )}

                {loading && onStop ? (
                    <Button 
                        danger
                        onClick={onStop} 
                        icon={<StopOutlined />}
                        style={{
                            position: 'absolute',
                            right: 12,
                            bottom: 12,
                            height: 32,
                            borderRadius: 6
                        }}
                    >
                        停止
                    </Button>
                ) : (
                    <Button 
                        type="primary" 
                        onClick={handleSubmit} 
                        loading={loading} 
                        icon={<SearchOutlined />}
                        style={{
                            position: 'absolute',
                            right: 12,
                            bottom: 12,
                            height: 32,
                            borderRadius: 6
                        }}
                    >
                        分析
                    </Button>
                )}
            </div>
        </Card>
    );
};
