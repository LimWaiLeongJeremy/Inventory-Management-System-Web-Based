import traceback

from .query.user_qry import (
    IST_USR_QRY, 
    GET_USR_BY_NAME,
    GET_ALL_USER_QRY,
    GET_USR_BY_ID,
    UDT_USER_DETAIL_BY_ID,

)
from datetime import datetime
from models.user_model import Auth_User, User

def ist_usr_repo(
    conn,
    username, 
    fullname,
    hashed_password,
    role
    ):

    cursor = conn.cursor()
    try:
        # Execute query
        cursor.execute(IST_USR_QRY, (
            username,
            fullname,
            hashed_password,
            True,
            datetime.now(),
            role
        ))

        new_id = cursor.fetchone()[0]

        # TODO
        # rollback if ist fail
        conn.commit()
        return True, new_id
    finally:
        cursor.close()


def get_user_by_username(
    conn,
    username
    ):

    cursor = conn.cursor()
    try:
        # Execute query
        cursor.execute(GET_USR_BY_NAME, (
            username,
        ))
        row = cursor.fetchone()
        if row is None:
            return False, None

        # Setting User model
        columns = [desc[0] for desc in cursor.description]
        user = Auth_User.from_row(columns, row)

        return True, user
    finally:
        cursor.close()


def get_all_user_repo(conn):
    cursor = conn.cursor()
    try:
        cursor.execute(GET_ALL_USER_QRY)

        rows = cursor.fetchall()
        if not rows:
            return False, "No users found"

        # Setting model
        columns = [desc[0] for desc in cursor.description]
        users = [
            User.from_row(columns, row)
            for row in rows
        ]

        return True, users

    finally:
        cursor.close()

def get_user_by_user_id_repo(
    conn,
    user_id
    ):

    cursor = conn.cursor()
    try:
        # Execute query
        cursor.execute(GET_USR_BY_ID, (
            user_id,
        ))
        row = cursor.fetchone()
        if row is None:
            return False, "User not found"

        # Setting User model
        columns = [desc[0] for desc in cursor.description]
        user = User.from_row(columns, row)

        return True, user
    finally:
        cursor.close()


def update_user_detail_by_id_repo(
    conn,
    user_id,
    username,
    full_name,
    is_active,
    role,
    must_change_password
):
    cursor = conn.cursor()
    try:
        cursor.execute(UDT_USER_DETAIL_BY_ID,(
            username,
            full_name,
            is_active,
            role,
            must_change_password,
            user_id,
        ))


        return cursor.rowcount > 0
    finally:
        cursor.close()
