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
        *
    FROM 
        users u;
"""