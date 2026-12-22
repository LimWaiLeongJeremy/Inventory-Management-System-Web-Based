import traceback

from database.db import get_db_connection
from repo.prod_repo import (
    get_product_by_location_zone_bin_repo, 
    get_location_by_product_id_repo,
    get_all_products_repo,
    get_products_by_stock_status_repo,
    get_current_stock_by_id_repo,
    ist_outbound_repo,
    ist_inbound_repo,
    get_product_stock_out_eligibility_repo,
    del_stock_repo,
    add_stock_repo,
    get_product_detail_by_id_repo,
    update_product_detail_by_id_repo,
    archive_product_repo,

)
from repo.logs_repo import (
    ist_txn_logs_repo,

)


def get_product_by_location_zone_bin_svc(
    location_code, 
    zone_id, 
    bin_id
):
    conn = get_db_connection()
    try:
        status, result = get_product_by_location_zone_bin_repo(
            conn, location_code, zone_id, bin_id)
        # Check if data exists
        if not result:
            return False, "Invalid location"
        
        return status, result
    # Raise exception if failed
    except Exception:
        conn.rollback()
        traceback.print_exc()
        raise
    finally:
        conn.close() 
    

# Stock transfer
def stock_transfer_svc(
        from_location_id, 
        to_location_id, 
        product_barcode, 
        quantity, 
        bin_id,
        reference,
        note,
        user_id
    ):
    conn = get_db_connection()
    try:
        # Get and lock product 
        source_exists, pre_trns_result = get_current_stock_by_id_repo(
            conn, from_location_id, product_barcode)
        # Check if data exists
        if not source_exists:
            return source_exists, "Invalid product"
        
        # Check for stock eligibility
        eligible = get_product_stock_out_eligibility_repo(
            conn,
            quantity,
            from_location_id,
            product_barcode
        )
        if not eligible:
            return False, (
                f"Not enough stock for product ID:{product_barcode} "
                f"at location ID:{from_location_id}"
            )

        # insert outbound record
        ist_out_success = ist_outbound_repo(
            conn, quantity, product_barcode, from_location_id)
        if not ist_out_success:
            conn.rollback()
            return ist_out_success, "Insert outbound record failed"
        source_updated, source_result = get_current_stock_by_id_repo(
            conn, from_location_id, product_barcode)

        # TODO 
        # get first inbound bin for all location
        # insert inbound record
        ist_in_success = ist_inbound_repo(
            conn, quantity, product_barcode, to_location_id, bin_id)
        if not ist_in_success:
            conn.rollback()
            return ist_in_success, "Insert inbound record failed"

        ist_txn_logs_success = ist_txn_logs_repo(
            conn,
            "TRANSFER",
            product_barcode,
            from_location_id,
            to_location_id,
            quantity,
            reference,
            note,
            user_id
        )
        if not ist_txn_logs_success:
            conn.rollback()
            return False, "Insert transaction log failed"

        dest_updated, dest_result = get_current_stock_by_id_repo(
            conn, to_location_id, product_barcode)

        result = {
            "source": [stk.to_dict() for stk in source_result],
            "destination": [stk.to_dict() for stk in dest_result],
            # TODO
            # Remove log status after testing
            "logs": ist_txn_logs_success
        }
        # TODO
        # Change to commit
        conn.rollback()
        return True, result
    # Raise exception if failed
    except Exception:
        conn.rollback()
        traceback.print_exc()
        raise
    finally:
        conn.close() 



# Outbound
def outbound_svc(
        from_location_id,
        product_barcode,
        quantity,
        reference,
        note,
        user_id
    ):
    conn = get_db_connection()
    try:
        # Get and lock product 
        source_exists, pre_out_result = get_current_stock_by_id_repo(
            conn, from_location_id, product_barcode)
        # Check if data exists
        if not source_exists:
            return source_exists, "Invalid product"
        
        # Check for stock eligibility
        eligible = get_product_stock_out_eligibility_repo(
            conn,
            quantity,
            from_location_id,
            product_barcode
        )
        if not eligible:
            return False, (
                f"Not enough stock for product ID:{product_barcode} "
                f"at location ID:{from_location_id}"
            )

        # insert outbound record
        ist_out_success = ist_outbound_repo(
            conn, quantity, product_barcode, from_location_id)
        if not ist_out_success:
            conn.rollback()
            return ist_out_success, "Outbound failed"
        post_out_updated, post_out_result = get_current_stock_by_id_repo(
            conn, from_location_id, product_barcode)

        ist_txn_logs_success = ist_txn_logs_repo(
            conn,
            "OUT",
            product_barcode,
            from_location_id,
            None,
            quantity,
            reference,
            note,
            user_id
        )

        if not ist_txn_logs_success:
            conn.rollback()
            return False, "Insert transaction log failed"

        result = {
            "pre_outbound": [stk.to_dict() for stk in pre_out_result],
            "post_outbound": [stk.to_dict() for stk in post_out_result],
            # TODO
            # Remove log status after testing
            "logs": ist_txn_logs_success
        }
        # TODO
        # Change to commit
        conn.rollback()
        return True, result
    # Raise exception if failed
    except Exception:
        conn.rollback()
        traceback.print_exc()
        raise
    finally:
        conn.close() 

# Inbound
def inbound_svc(
    to_location_id,
    product_barcode,
    quantity,
    bin_id,
    reference,
    note,
    user_id
):
# TODO
# Check on front end if produnt in product table,
# can we create a new record in stock_levels using this method.
    conn = get_db_connection()
    try:
        # Get and lock product 
        source_exists, pre_in_result = get_current_stock_by_id_repo(
            conn, to_location_id, product_barcode)
        # Check if data exists
        if not source_exists:
            return source_exists, "Invalid product, please add the product to the database."

        # insert outbound record
        ist_in_success = ist_inbound_repo(
            conn, quantity, product_barcode, to_location_id, bin_id)
        if not ist_in_success:
            conn.rollback()
            return ist_in_success, "Inbound failed"
        post_in_updated, post_in_result = get_current_stock_by_id_repo(
            conn, to_location_id, product_barcode)

        ist_txn_logs_success = ist_txn_logs_repo(
            conn,
            "IN",
            product_barcode,
            None,
            to_location_id,
            quantity,
            reference,
            note,
            user_id
        )

        if not ist_txn_logs_success:
            conn.rollback()
            return False, "Insert transaction log failed"

        result = {
            "pre_inbound": [stk.to_dict() for stk in pre_in_result],
            "post_inbound": [stk.to_dict() for stk in post_in_result],
            # TODO
            # Remove log status after testing
            "logs": ist_txn_logs_success
        }
        # TODO
        # Change to commit
        conn.rollback()
        return True, result
    # Raise exception if failed
    except Exception:
        conn.rollback()
        traceback.print_exc()
        raise
    finally:
        conn.close() 


def del_stock_svc(product_barcode, location_id, reference, note, user_id):
    # TODO
    # Add logic to delete from product table
    conn = get_db_connection()
    try:
        # Get and lock product 
        source_exists, pre_del_result = get_current_stock_by_id_repo(
            conn, location_id, product_barcode)
        # Check if data exists
        if not source_exists:
            return source_exists, "Invalid product"
        # Check if stock quantity is 0
        if pre_del_result[0].quantity != 0:
            return False, "Product still have stock, please make sure product is out of stock before deleting."
        
        del_success = del_stock_repo(conn, product_barcode, location_id)
        if not del_success:
            conn.rollback()
            return del_success, "Deletion failed"

        ist_txn_logs_success = ist_txn_logs_repo(
            conn,
            "ADJUSTMENT",
            product_barcode,
            location_id,
            None,
            0,
            reference,
            note,
            user_id
        )

        # TODO
        # Change to commit
        conn.rollback()
        return del_success
      # Raise exception if failed
    except Exception:
        conn.rollback()
        traceback.print_exc()
        raise
    finally:
        conn.close() 


def add_stock_svc(product_barcode, location_id, quantity, bin_id, reference, note, user_id):
    # TODO
    # Add logic to add into product table
    conn = get_db_connection()
    try:
        # Get and lock product 
        source_exists, pre_del_result = get_current_stock_by_id_repo(
            conn, location_id, product_barcode)
        # Check if data exists
        if source_exists:
            return not source_exists, "Stock already existed"
        
        add_success = add_stock_repo(conn, product_barcode, location_id, quantity, bin_id)
        if not add_success:
            conn.rollback()
            return del_success, "Add failed"

        ist_txn_logs_success = ist_txn_logs_repo(
            conn,
            "ADJUSTMENT",
            product_barcode,
            None,
            location_id,
            quantity,
            reference,
            note,
            user_id
        )

        # TODO
        # Change to commit
        conn.rollback()
        return add_success, "Product added successfully"
      # Raise exception if failed
    except Exception:
        conn.rollback()
        traceback.print_exc()
        raise
    finally:
        conn.close() 


def get_location_by_product_svc(product_barcode):
    conn = get_db_connection()
    try:
        status, result = get_location_by_product_id_repo(
            conn, product_barcode)
        # Check if data exists
        if not result:
            return False, "Invalid product"
        
        return status, result
    # Raise exception if failed
    except Exception:
        conn.rollback()
        traceback.print_exc()
        raise
    finally:
        conn.close() 


def get_all_products_svc():
    conn = get_db_connection()

    try:
        products = get_all_products_repo(conn)

        # Check if products exist
        if not products:
            return False, "No products found"

        return True, products

    except Exception:
        conn.rollback()
        traceback.print_exc()
        raise

    finally:
        conn.close()


def archive_product_svc(product_barcode):
    conn = get_db_connection()

    try:
        # Retrieve all locations belonging to this product
        _, locations = get_location_by_product_id_repo(
            conn, product_barcode
        )

        # Check stock quantity at every location
        for location in locations:
            if location.quantity > 0:
                conn.rollback()
                return False, (
                    "Cannot archive product because stock still "
                    "exists at one or more locations."
                )

        # Archive product
        success = archive_product_repo(conn, product_barcode)

        if not success:
            conn.rollback()
            return False, "Product not found or already archived"

        conn.commit()

        return True, "Product archived successfully"

    except Exception:
        conn.rollback()
        traceback.print_exc()
        raise

    finally:
        conn.close()



def get_products_by_stock_status_svc(status):
    conn = get_db_connection()
    try:
        status, result = get_products_by_stock_status_repo(conn, status)

        # Empty list is valid (no products in this status)
        return status, result
    # Raise exception if failed
    except Exception:
        conn.rollback()
        traceback.print_exc()
        raise
    finally:
        conn.close()


def get_product_detail_by_id_svc(product_barcode):
    conn = get_db_connection()
    try:
        status, product = get_product_detail_by_id_repo(conn, product_barcode)
        # Check if products exist
        if not status:
            return status, product

        return status, product

    except Exception:
        conn.rollback()
        traceback.print_exc()
        raise

    finally:
        conn.close()

    
def update_product_detail_by_id_svc(
    sku,
    name,
    category,
    unit,
    reorder_level,
    product_barcode
):

    conn = get_db_connection()
    try:
        status = update_product_detail_by_id_repo(
            conn,
            sku,
            name,
            category,
            unit,
            reorder_level,
            product_barcode
        )

        conn.commit()
    
        if not status:
            return status, "Update failed"
        return status, "uUpdate successful"
    
    except Exception:
        conn.rollback()
        traceback.print_exc()
        raise

    finally:
        conn.close()