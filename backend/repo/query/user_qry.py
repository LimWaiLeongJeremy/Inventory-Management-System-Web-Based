IST_USR_QRY = """
    INSERT INTO users (
        username, 
        full_name, 
        password_hash, 
        is_active, 
        created_at, 
        role
    ) 
    VALUES (
        %s,     
        %s,     
        %s,     
        %s,     
        %s,     
        %s      
    )
    RETURNING 
        id;
"""

GET_USR_BY_NAME = """
    SELECT 
        * 
    FROM 
        users 
    WHERE 
        username = %s;  
"""


GET_ALL_USER_QRY = """
    SELECT 
        u.id, 
        u.username, 
        u.full_name, 
        u.is_active, 
        u.created_at, 
        u.role, 
        u.must_change_password 
    FROM 
        users u;
"""


GET_USR_BY_ID = """
    SELECT 
        u.id, 
        u.username, 
        u.full_name, 
        u.is_active, 
        u.created_at, 
        u.role, 
        u.must_change_password
    FROM 
        users u
    WHERE 
        u.id = %s;  
"""

UDT_USER_DETAIL_BY_ID = """
    UPDATE users
    SET
        username = %s,
        full_name = %s,
        is_active = %s,
        role = %s,
        must_change_password = %s
    WHERE id = %s;
"""