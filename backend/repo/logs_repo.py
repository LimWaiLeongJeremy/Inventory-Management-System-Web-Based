from .query.logs_qry import (
    IST_TXN_LOGS,
    GET_TXN_LOGS,
)

from models.logs_model import (
    Transaction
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

def get_txn_logs_repo(conn):
    cursor = conn.cursor()

    try:
        cursor.execute(GET_TXN_LOGS)

        rows = cursor.fetchall()

        columns = [column[0] for column in cursor.description]

        logs = [
            Transaction.from_row(columns, row)
            for row in rows
        ]
        if not logs:
            return False, "No logs found"
        return True, logs
    finally:
        cursor.close()