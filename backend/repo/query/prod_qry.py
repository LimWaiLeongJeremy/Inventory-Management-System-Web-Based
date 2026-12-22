GET_PRODUCT_BY_LOCATION_ZONE_BIN = """
    SELECT  
        p.barcode, 
		p.sku,
        p.name, 
        p.category, 
        p.unit, 
        p.reorder_level,
		st.quantity quantity,
		l.code location,
		z.id zone,
		b.id bin
    FROM 
        locations l,
        zones z,
        bins b,
		stock_levels st,
		products p
    WHERE 
        l.id = z.location_id
    AND
        z.id = b.zone_id
	AND
		st.location_id = l.id
	AND
		st.bin_id = b.id
	AND
		st.product_id = p.barcode
    AND 
        l.code = %s
    AND
        z.id = %s
	AND
		b.id = %s
	ORDER BY
		p.name
    ;
"""

GET_LOCATION_BY_PRODUCT = """
    SELECT 
        p.barcode, 
        p.sku, 
        p.name, 
        p.category, 
        p.unit, 
        p.reorder_level, 
        st.quantity quantity, 
        l.code location, 
        l.id location_id,
        b.zone_id zone, 
        st.bin_id bin
    FROM 
        stock_levels st, 
        products p, 
        locations l, 
        bins b 
    WHERE 
		p.barcode = st.product_id
	AND
		l.id = st.location_id
	AND
		b.id = st.bin_id
	AND
        p.barcode = %s
    ORDER BY 
        l.code
    ;
"""



# ============= Stock Transfer queries ==============

# Check and lock current stock
GET_CUR_STOCK_BY_ID_FOR_UPDATE = """
    SELECT 
        st.*
    FROM 
        stock_levels st, 
        products p, 
        locations l
    WHERE 
        st.product_id = p.barcode
    AND 
        st.location_id = l.id
    AND 
        l.id = %s
    AND 
        p.barcode = %s
    FOR UPDATE OF st
    ;
"""

# Deduction of stocks from source location
IST_OUTBOUND = """
    UPDATE 
        stock_levels
    SET 
        quantity = quantity - %s
    WHERE 
        product_id = %s
    AND 
        location_id = %s
    ;
"""

# Insertion od stocks to  destination location
IST_INBOUND = """
    INSERT INTO stock_levels (
    product_id,
    location_id,
    quantity,
	bin_id
    )
    VALUES (%s, %s, %s, %s)
    ON CONFLICT (product_id, location_id)
    DO UPDATE SET
        quantity = stock_levels.quantity + EXCLUDED.quantity,
        bin_id = EXCLUDED.bin_id;
"""

DEL_STOCK = """
    DELETE FROM 
        stock_levels st
    WHERE 
        st.product_id = %s
    AND 
        st.location_id = %s
    AND 
        st.quantity = 0;
"""


ADD_STOCK = """
    INSERT INTO stock_levels (
        product_id,
        location_id,
        quantity,
        bin_id
    )
    VALUES (%s, %s, %s, %s);
"""


# For populating the value when updating product
GET_PRODUCT_DETAIL_BY_ID = """
    SELECT 
        p.barcode,
        p.sku,
        p.name,
        p.category,
        p.unit,
        p.reorder_level 
    FROM 
        products p 
    WHERE 
        p.barcode = %s; 
"""


# Updating product detail
UDT_PRODUCT_DETAIL_BY_ID = """
    UPDATE products
    SET
        sku = %s,
        name = %s,
        category = %s,
        unit = %s,
        reorder_level = %s
WHERE barcode = %s;
"""


# Check transfer eligibility
GET_STOCK_OUT_ELIGIBILITY = """
    SELECT 
		CASE
	        WHEN COALESCE(st.quantity, 0) < %s
	            THEN FALSE	
	        ELSE TRUE
	    END AS status
    FROM 
        stock_levels st, 
        products p, 
        locations l
    WHERE 
        st.product_id = p.barcode
    AND 
        st.location_id = l.id
    AND 
        l.id = %s
    AND 
        p.barcode = %s
    ;
"""


# Get all products
GET_ALL_PRODUCTS = """
    SELECT
        p.barcode,
        p.sku,
        p.name,
        p.category,
        p.unit,
        p.reorder_level,
        p.is_active,

        COALESCE(SUM(sl.quantity), 0) AS quantity,

        COALESCE(STRING_AGG(DISTINCT l.name, ', '), '-') AS location,
        COALESCE(STRING_AGG(DISTINCT z.code, ', '), '-') AS zone,
        COALESCE(STRING_AGG(DISTINCT b.code, ', '), '-') AS bin,

        CASE
            -- Any existing location has zero or negative stock
            WHEN EXISTS (
                SELECT 1
                FROM stock_levels sl2
                WHERE sl2.product_id = p.barcode
                GROUP BY sl2.location_id
                HAVING SUM(sl2.quantity) <= 0
            )
                THEN 'Out of Stock'

            -- Any existing location has low stock
            WHEN EXISTS (
                SELECT 1
                FROM stock_levels sl2
                WHERE sl2.product_id = p.barcode
                GROUP BY sl2.location_id
                HAVING SUM(sl2.quantity) <= p.reorder_level
            )
                THEN 'Low Stock'

                        ELSE 'In Stock'
        END AS status,

        COALESCE(
            (
                SELECT json_agg(
                    json_build_object(
                        'location', location_rows.location,
                        'quantity', location_rows.quantity,
                        'zone', location_rows.zone,
                        'bin', location_rows.bin
                    )
                    ORDER BY location_rows.location
                )
                FROM (
                    SELECT
                        l2.name AS location,
                        COALESCE(SUM(sl2.quantity), 0) AS quantity,
                        COALESCE(STRING_AGG(DISTINCT z2.code, ', '), '-') AS zone,
                        COALESCE(STRING_AGG(DISTINCT b2.code, ', '), '-') AS bin

                    FROM stock_levels sl2

                    LEFT JOIN locations l2
                        ON sl2.location_id = l2.id

                    LEFT JOIN bins b2
                        ON sl2.bin_id = b2.id

                    LEFT JOIN zones z2
                        ON b2.zone_id = z2.id

                    WHERE sl2.product_id = p.barcode

                    GROUP BY sl2.location_id, l2.name
                ) AS location_rows
            ),
            '[]'::json
        ) AS location_details

    FROM products p

    LEFT JOIN stock_levels sl
        ON p.barcode = sl.product_id

    LEFT JOIN locations l
        ON sl.location_id = l.id

    LEFT JOIN bins b
        ON sl.bin_id = b.id

    LEFT JOIN zones z
        ON b.zone_id = z.id

    WHERE p.is_active = TRUE

    GROUP BY
        p.barcode,
        p.sku,
        p.name,
        p.category,
        p.unit,
        p.reorder_level

    ORDER BY p.barcode
"""

ARCHIVE_PRODUCT ="""
        UPDATE products
        SET is_active = FALSE
        WHERE barcode = %s
        AND is_active = TRUE;
    
"""



# Get products filtered by stock status (Low Stock / Out of Stock)
# Quantity and Stock status are checked individually at each location

GET_PRODUCTS_BY_STOCK_STATUS = """
    SELECT *
    FROM (
        SELECT
            p.barcode,
            p.sku,
            p.name,
            p.category,
            p.unit,
            p.reorder_level,
            COALESCE(sl.quantity, 0) AS quantity,
            l.name AS location,
            z.code AS zone,
            b.code AS bin,
            CASE
                WHEN COALESCE(sl.quantity, 0) <= 0
                    THEN 'Out of Stock'
                WHEN COALESCE(sl.quantity, 0) <= p.reorder_level
                    THEN 'Low Stock'
                ELSE 'In Stock'
            END AS status
        FROM products p
        LEFT JOIN stock_levels sl
            ON p.barcode = sl.product_id
        LEFT JOIN locations l
            ON sl.location_id = l.id
        LEFT JOIN bins b
            ON sl.bin_id = b.id
        LEFT JOIN zones z
            ON b.zone_id = z.id
    ) AS stock_summary
    WHERE
        stock_summary.status = %s
    ORDER BY
        stock_summary.quantity, stock_summary.barcode
    ;
"""
