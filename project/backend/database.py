import psycopg2
from psycopg2.extras import RealDictCursor
from config import settings
from decimal import Decimal

class HologresDB:
    def __init__(self):
        self.conn_params = {
            "host": settings.HOLOGRES_HOST,
            "port": settings.HOLOGRES_PORT,
            "database": settings.HOLOGRES_DB,
            "user": settings.HOLOGRES_USER,
            "password": settings.HOLOGRES_PASSWORD
        }

    def get_connection(self):
        try:
            conn = psycopg2.connect(**self.conn_params)
            return conn
        except Exception as e:
            print(f"Error connecting to Hologres: {e}")
            raise e

    def execute_query(self, query: str, params=None):
        conn = self.get_connection()
        try:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                cur.execute(query, params)
                # Check if query returns rows
                if cur.description:
                    result = cur.fetchall()
                    # Convert RealDictRow to dict and handle Decimal
                    json_safe_result = []
                    for row in result:
                        new_row = dict(row)
                        for key, value in new_row.items():
                            if isinstance(value, Decimal):
                                new_row[key] = float(value)
                        json_safe_result.append(new_row)
                    return json_safe_result
                else:
                    conn.commit()
                    return {"status": "success"}
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            conn.close()

db = HologresDB()

if __name__ == '__main__':
    r = db.execute_query('''select * from qbi_jingxuan_homepage_rec_d1 where dt >= '20260101';''')
    print(r)
