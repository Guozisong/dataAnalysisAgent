from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from agent import get_agent_executor
from database import db
import json
import uvicorn

app = FastAPI(title="Data Analysis Agent API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

class AnalyzeRequest(BaseModel):
    question: str

class AnalyzeResponse(BaseModel):
    analysis: str
    chart_configs: List[Dict[str, Any]] = []
    datas: List[List[Dict[str, Any]]] = []

@app.get("/api/health")
async def health_check():
    return {"status": "ok"}

@app.get("/api/tables", response_model=List[str])
async def get_tables():
    try:
        query = "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';"
        results = db.execute_query(query)
        if isinstance(results, list):
            return [row['table_name'] for row in results]
        return []
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error listing tables: {str(e)}")

@app.post("/api/analyze", response_model=AnalyzeResponse)
async def analyze(request: AnalyzeRequest):
    agent_executor = get_agent_executor()
    
    try:
        # Use ainvoke instead of invoke to support async execution and cancellation
        result = await agent_executor.ainvoke({"input": request.question})
        
        analysis = result["output"]
        intermediate_steps = result.get("intermediate_steps", [])
        
        chart_configs = []
        datas = []
        
        # Extract data and chart config from intermediate steps
        for step in intermediate_steps:
            action, observation = step
            
            if action.tool == "execute_sql":
                # Observation is the data returned by SQL
                if isinstance(observation, list):
                    datas.append(observation)
                elif isinstance(observation, str):
                    pass 
            
            if action.tool == "generate_chart_config":
                # Observation is the output of the tool (JSON string)
                try:
                    if isinstance(observation, str):
                        config = json.loads(observation)
                        chart_configs.append(config)
                except json.JSONDecodeError:
                    pass

        return AnalyzeResponse(
            analysis=analysis,
            chart_configs=chart_configs,
            datas=datas
        )

    except Exception as e:
        # FastAPI handles CancelledError automatically when client disconnects
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
