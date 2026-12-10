import traceback

from flask import (
    Blueprint, 
    jsonify,
    request
)
from flask_jwt_extended import (
    jwt_required, 
    get_jwt, 
    get_jwt_identity
)

from services.logs_svc import (
    get_txn_logs_svc,

)

# ========== Create blueprint ==========
logs_bp = Blueprint("logs", __name__)

@logs_bp.route('/api/logs', methods=['GET'])
@jwt_required()
def get_prod_by_loc_api():    
    try:
        success, logs = get_txn_logs_svc()

        if not success:
            return jsonify({
                "status": "error",
                "data": logs
            }),409

        return jsonify({
            'status': "success",
            'logs': [log.to_dict() for log in logs]
        }), 200

    except Exception:
        traceback.print_exc()

        return jsonify({
            "status": "error",
            "data": "Internal server error"
        }), 500