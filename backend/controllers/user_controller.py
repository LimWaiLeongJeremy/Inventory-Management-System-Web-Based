import traceback

from flask import (
    Blueprint, 
    jsonify, 
    request, 
    session
)
from flask_jwt_extended import jwt_required, get_jwt
from services.user_svc import (
    user_auth_svc, 
    user_create_svc,
    get_all_user_svc,
    get_user_by_username_repo,
)

# ========== Create blueprint ==========
user_bp = Blueprint("auth", __name__)


# User API
@user_bp.route('/api/user/create', methods=['POST'])
@jwt_required()
def user_create_api():
    # Check for access 
    claims = get_jwt()
    if claims.get("role") != "admin":
        return jsonify({
            "status": "error",
            "data": "Forbidden"
        }), 403
        
    # get data from body
    data = request.get_json()  

    # Validate if body has content
    if data is None:
        return jsonify({
            "status": "error",
            "data": "Invalid or missing JSON data"
        }), 400
        
    # retriving datas
    username = data.get('username', "")
    password = data.get('password', "")
    fullname = data.get('fullname', "")
    role = data.get('role', "")

    # validate json value
    if not isinstance(username, str) or not username:
        return jsonify({
            "status": "error",
            "data": "Username cannot be empty"
        }), 400
    

    if not isinstance(password, str) or not password:
        return jsonify({
            "status": "error",
            "data": "Password cannot be empty"
        }), 400

    if len(password) < 8:
        return jsonify({
            "status": "error",
            "data": "Password must be at least 8 characters"
        }), 400

    # data sanitization
    username = username.strip().lower()
    role = role.strip().lower()

    # Try to create user 
    try:
        success, result = user_create_svc(username, fullname, password, role)
        if not success:
            return jsonify({
                "status": "error",
                "data": result
            }),409
            
        return jsonify({
            "status": "success",
            "data": result
        }), 200   

    except Exception:
        traceback.print_exc()

        return jsonify({
            "status": "error",
            "data": "Internal server error"
        }), 500



@user_bp.route('/api/user/login', methods=['POST'])
def user_login_api():
    # get data from body
    data = request.get_json()  

    # Validate if body has content
    if data is None:
        return jsonify({
            "status": "error",
            "data": "Invalid or missing JSON data"
        }), 400

    # retriving datas
    username = data.get('username', "")
    password = data.get('password', "")
    remember = data.get('remember', False)

    # validate json value
    if not isinstance(username, str) or not username:
        return jsonify({
            "status": "error",
            "data": "Username cannot be empty"
        }), 400
    

    if not isinstance(password, str) or not password:
        return jsonify({
            "status": "error",
            "data": "Password cannot be empty"
        }), 400


    if len(password) < 8:
        return jsonify({
            "status": "error",
            "data": "Password must be at least 8 characters"
        }), 400

    # data sanitization
    username = username.strip().lower()

    try:
        success, result = user_auth_svc(username, password)
        if not success:
            return jsonify({
                "status": "error",
                "data": result
            }), 401

        # Set user session
        session.clear()
        session.permanent = remember
        session["user_id"] = result["user_id"]
        session["username"] = result["username"]
        session["role"] = result["role"]

        return jsonify({
            "status": "success",
            "data": result
        }), 200


    except Exception:
        traceback.print_exc()

        return jsonify({
            "status": "error",
            "data": "Internal server error"
        }), 500


@user_bp.route('/api/user/logout', methods=['POST'])
def user_logout_api():
    # Remove the login session; the frontend also deletes its stored token
    session.clear()

    return jsonify({
        "status": "success",
        "data": "Logged out"
    }), 200


@user_bp.route('/api/user/list', methods=['GET'])
@jwt_required()
def get_all_user_api():
    # Check for access 
    claims = get_jwt()
    if claims.get("role") != "admin":
        return jsonify({
            "status": "error",
            "data": "Forbidden"
        }), 403
    try:
        success, result = get_all_user_svc()
        if not success:
            return jsonify({
                "status": "error",
                "data": result
            }), 401

        return jsonify({
            "status": "success",
            "data": result
        }), 200


    except Exception:
        traceback.print_exc()

        return jsonify({
            "status": "error",
            "data": "Internal server error"
        }), 500


@user_bp.route('/api/user/<string:username>', methods=['GET'])
@jwt_required()
def get_user_by_username_api(username):
    if not isinstance(username, str) or not username:
        return jsonify({
            "status": "error",
            "data": "username cannot be empty"
        }), 400
    try:
        success, result = get_user_by_username_repo(username)
        if not success:
            return jsonify({
                "status": "error",
                "data": "User not found"
            }), 401

        return jsonify({
            "status": "success",
            "data": result
        }), 200

    
    except Exception:
        traceback.print_exc()

        return jsonify({
            "status": "error",
            "data": "Internal server error"
        }), 500
