# Update logs
IST_TXN_LOGS = """
    INSERT INTO transactions (
        type,
        product_id,
        from_location_id,
        to_location_id,
        quantity,
        reference,
        note,
        submission_id,
        user_id
    )
    VALUES (
        %s,
        %s,
        %s,
        %s,
        %s,
        %s, 
        %s,
        gen_random_uuid(),
        %s
    );
"""


GET_TXN_LOGS = """
    SELECT 
        *
    FROM 
        transactions 
    ORDER BY 12;
"""