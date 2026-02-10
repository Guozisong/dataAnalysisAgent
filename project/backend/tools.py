from langchain.tools import tool
from typing import List, Dict, Any, Optional
from database import db
import json
import re

@tool
def list_tables() -> List[str]:
    """
    List all available tables in the public schema of Hologres database.
    Useful for understanding what data is available.
    """
    query = "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';"
    try:
        results = db.execute_query(query)
        return [row['table_name'] for row in results]
    except Exception as e:
        return [f"Error listing tables: {str(e)}"]

@tool
def get_table_schema(table_name: str) -> List[Dict[str, str]]:
    """
    Get the schema (column names and types) for a specific table.
    Args:
        table_name: The name of the table to inspect.
    """
    query = """
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = %s AND table_schema = 'public';
    """
    try:
        results = db.execute_query(query, (table_name,))
        return results
    except Exception as e:
        return [{"error": f"Error getting schema for {table_name}: {str(e)}"}]

@tool
def execute_sql(sql_query: str) -> Any:
    """
    Execute a SELECT SQL query against the Hologres database.
    Input must be a valid SELECT statement.
    """
    # Security check: only allow SELECT
    if not re.match(r'^\s*SELECT', sql_query, re.IGNORECASE):
        return "Error: Only SELECT statements are allowed for security reasons."
    
    forbidden_keywords = ['INSERT', 'UPDATE', 'DELETE', 'DROP', 'ALTER', 'TRUNCATE', 'GRANT', 'REVOKE']
    for keyword in forbidden_keywords:
        if re.search(r'\b' + keyword + r'\b', sql_query, re.IGNORECASE):
            return f"Error: Statement contains forbidden keyword '{keyword}'."

    try:
        # Limit rows to prevent massive data transfer if not specified
        if "LIMIT" not in sql_query.upper():
             sql_query += " LIMIT 100"
             
        results = db.execute_query(sql_query)
        return results
    except Exception as e:
        return f"Error executing SQL: {str(e)}"

@tool
def generate_chart_config(chart_type: str, x_key: str, y_keys: List[str], title: str, description: str = "") -> str:
    """
    Generate the configuration for a chart based on the analysis data.
    Args:
        chart_type: One of 'bar', 'line', 'pie', 'area'.
        x_key: The key in the data to use for the X axis (category).
        y_keys: List of keys in the data to use for the Y axis (values).
        title: The title of the chart.
        description: Brief description of what the chart shows.
    """
    config = {
        "chart_type": chart_type,
        "x_key": x_key,
        "y_keys": y_keys,
        "title": title,
        "description": description
    }
    return json.dumps(config)
