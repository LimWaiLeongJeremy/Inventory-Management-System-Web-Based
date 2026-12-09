import traceback

from .query.prod_qry import (
    GET_PRODUCT_BY_LOCATION_ZONE_BIN,
    GET_LOCATION_BY_PRODUCT,
    GET_ALL_PRODUCTS,
    GET_PRODUCTS_BY_STOCK_STATUS,
    GET_CUR_STOCK_BY_ID_FOR_UPDATE,
    IST_OUTBOUND,
    IST_INBOUND,
    IST_TXN_LOGS,
    GET_STOCK_OUT_ELIGIBILITY,
    DEL_STOCK,
    ADD_STOCK,
    GET_PRODUCT_DETAIL_BY_ID,
    UDT_PRODUCT_DETAIL_BY_ID,
)

from models.prod_model import (
    Product,
    Stocks,
    Stock_Level,
    Product_Detail,
)

def get_product_by_location_zone_bin_repo(
    conn, 
    location_code, 
    zone_id, 
    bin_id
):
    cursor = conn.cursor()
    try:
        # Execute query
        rows = cursor.execute(
            GET_PRODUCT_BY_LOCATION_ZONE_BIN, 
            (location_code, zone_id, bin_id,)).fetchall()

        # Setting model
        columns = [desc[0] for desc in cursor.description]
        products = [Product.from_row(columns, row) for row in rows]

        return True, products
    finally:
        cursor.close()


# Stock transfer
def get_current_stock_by_id_repo(conn, location_id, product_barcode):
    cursor = conn.cursor()
    try:
        # Execute query
        rows = cursor.execute(
            GET_CUR_STOCK_BY_ID_FOR_UPDATE, 
            (
                location_id,
                product_barcode,
            ))

        # Setting model
        columns = [desc[0] for desc in cursor.description]
        stock_Level = [Stock_Level.from_row(columns, row) for row in rows]

        if not stock_Level:
            return False, "No stock found"
        return True, stock_Level
    finally:
        cursor.close()


def ist_outbound_repo(conn, quantity, product_id, location_id):
    cursor = conn.cursor()
    try:
        # Execute query
        rows = cursor.execute(
            IST_OUTBOUND, 
            (
                quantity,
                product_id,
                location_id
            ))

        if cursor.rowcount > 0:
            return True
        return False
    finally:
        cursor.close()


def ist_inbound_repo(conn, quantity, product_id, location_id, bin_id):
    cursor = conn.cursor()
    try:
        # Execute query
        rows = cursor.execute(
            IST_INBOUND, 
            (
                product_id,
                location_id,
                quantity,
                bin_id
            ))

        if cursor.rowcount > 0:
            return True
        return False
    finally:
        cursor.close()



def del_stock_repo(conn, product_barcode, location_id):
    cursor = conn.cursor()
    try:
        cursor.execute(
            DEL_STOCK,
            (
                product_barcode,
                location_id
            )
        )

        if cursor.rowcount > 0:
            return True
        return False
    finally:
        cursor.close()


def add_stock_repo(conn, product_barcode, location_id, quantity, bin_id):
    cursor = conn.cursor()
    try:
        cursor.execute(
            ADD_STOCK,
            (
                product_barcode,
                location_id,
                quantity,
                bin_id
            )
        )

        if cursor.rowcount > 0:
            return True
        return False
    finally:
        cursor.close()
    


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




def get_product_stock_out_eligibility_repo(conn, quantity, location_id, product_barcode):
    cursor = conn.cursor()
    try:
        # Execute query
        status = cursor.execute(
            GET_STOCK_OUT_ELIGIBILITY, 
            (quantity, location_id, product_barcode,)).fetchone()[0]

        return status if status else False
    finally:
        cursor.close()




def get_all_products_repo(conn):
    cursor = conn.cursor()

    try:
        cursor.execute(GET_ALL_PRODUCTS)

        rows = cursor.fetchall()

        columns = [column[0] for column in cursor.description]

        products = [
            Stocks.from_row(columns, row)
            for row in rows
        ]
        return products
    finally:
        cursor.close()



def get_products_by_stock_status_repo(conn, status):
    cursor = conn.cursor()
    try:
        # Execute query
        rows = cursor.execute(
            GET_PRODUCTS_BY_STOCK_STATUS,
            (status,)).fetchall()

        # Setting model
        columns = [desc[0] for desc in cursor.description]
        products = [Stocks.from_row(columns, row) for row in rows]

        return True, products
    finally:
        cursor.close()


def get_location_by_product_id_repo(conn, product_barcode):
    cursor = conn.cursor()
    try:
        # Execute query
        rows = cursor.execute(
            GET_LOCATION_BY_PRODUCT, 
            (
                product_barcode,
            ))

        # Setting model
        columns = [desc[0] for desc in cursor.description]
        products = [Product.from_row(columns, row) for row in rows]

        return True, products
    finally:
        cursor.close()


def get_product_detail_by_id_repo(conn, product_barcode):
    cursor = conn.cursor()
    try:
        cursor.execute(GET_PRODUCT_DETAIL_BY_ID,(product_barcode,))

        rows = cursor.fetchall()
        columns = [column[0] for column in cursor.description]
        product = [Product_Detail.from_row(columns, row) for row in rows]
        print(product)
        if not product:
            return False, "Product not found"

        return True, product
    finally:
        cursor.close()


def update_product_detail_by_id_repo(
    conn,
    sku,
    name,
    category,
    unit,
    reorder_level,
    product_barcode
):

    cursor = conn.cursor()
    try:
        cursor.execute(UDT_PRODUCT_DETAIL_BY_ID,(
            sku,
            name,
            category,
            unit,
            reorder_level,
            product_barcode
        ))

        print("prod repo")
        print(cursor.rowcount)

        return cursor.rowcount > 0
    finally:
        cursor.close()
