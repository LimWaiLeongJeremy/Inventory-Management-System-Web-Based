import traceback

from .query.logs_qry import (
    IST_TXN_LOGS,
)

def ist_txn_logs_repo(
        conn, 
        types, 
        product_id, 
        from_location_id, 
        to_location_id, 
        quantity, 
        reference, 
        note,
        user_id
    ):
    cursor = conn.cursor()
    try:
        # Execute query
        rows = cursor.execute(
            IST_TXN_LOGS, 
            (
                types, 
                product_id, 
                from_location_id, 
                to_location_id, 
                quantity, 
                reference, 
                note,
                user_id
            ))

        if cursor.rowcount > 0:
            return True
        return False
    finally:
        cursor.close()