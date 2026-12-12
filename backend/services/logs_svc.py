from database.db import get_db_connection
from repo.logs_repo import (
    get_txn_logs_repo,

)


def get_txn_logs_svc():
    conn = get_db_connection()
    try:
        status, result = get_txn_logs_repo(
            conn,)
        return status, result
    # Raise exception if failed
    except Exception:
        conn.rollback()
        traceback.print_exc()
        raise
    finally:
        conn.close() 