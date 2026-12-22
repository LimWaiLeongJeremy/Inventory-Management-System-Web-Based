import traceback

from flask import (
    Blueprint, 
    jsonify,
    request
)
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity

from services.prod_svc import (
    get_product_by_location_zone_bin_svc, 
    get_location_by_product_svc,
    get_all_products_svc,
    get_products_by_stock_status_svc,
    stock_transfer_svc,
    outbound_svc,
    inbound_svc,
    del_stock_svc,
    add_stock_svc,
    get_product_detail_by_id_svc,
    update_product_detail_by_id_svc,
    archive_product_svc,

)

# ========== Create blueprint ==========
product_bp = Blueprint("product", __name__)



# product api
@product_bp.route('/api/product/<string:location_code>/<int:zone_id>/<int:bin_id>/', methods=['GET'])
@jwt_required()
def get_prod_by_loc_api(location_code, zone_id, bin_id):    
    # validate json value
    if not isinstance(location_code, str) or not location_code:
        return jsonify({
            "status": "error",
            "data": "location cannot be empty"
        }), 400

    if not isinstance(zone_id, int) or not zone_id:
        return jsonify({
            "status": "error",
            "data": "zone cannot be empty"
        }), 400
        
    if not isinstance(bin_id, int) or not bin_id:
        return jsonify({
            "status": "error",
            "data": "bin cannot be empty"
        }), 400

    try:
        success, products = get_product_by_location_zone_bin_svc(location_code, zone_id, bin_id)

        if not success:
                return jsonify({
                    "status": "error",
                    "data": products
                }),409
        return jsonify({
            'status': "success",
            'products': [prod.to_dict() for prod in products]
        }), 200

    except Exception:
        traceback.print_exc()

        return jsonify({
            "status": "error",
            "data": "Internal server error"
        }), 500


# Stock transfer api
@product_bp.route('/api/product/transfer/', methods=['POST'])
@jwt_required()
def stock_transfer_api():   
    # get data from body
    data = request.get_json()  

    # Validate if body has content
    if data is None:
        return jsonify({
            "status": "error",
            "data": "Invalid or missing JSON data"
        }), 400

    # retriving datas
    from_location_id = data.get('from_location_id', "")
    to_location_id = data.get('to_location_id', "")
    product_barcode = data.get('product_barcode', "")
    quantity = data.get('quantity', "")
    bin_id = data.get('bin_id', "")
    reference = data.get('reference', "")
    note = data.get('note', "")
    user_id = get_jwt_identity()
    

    # validate json value
    if not isinstance(from_location_id, int) or not from_location_id:
        return jsonify({
            "status": "error",
            "data": "source location cannot be empty"
        }), 400

    if not isinstance(to_location_id, int) or not to_location_id:
        return jsonify({
            "status": "error",
            "data": "destination location cannot be empty"
        }), 400

    if not isinstance(product_barcode, str) or not product_barcode:
        return jsonify({
            "status": "error",
            "data": "product cannot be empty"
        }), 400

    if not isinstance(quantity, int) or not quantity:
        return jsonify({
            "status": "error",
            "data": "quantity cannot be empty"
        }), 400

    if not isinstance(bin_id, int) or not bin_id:
        return jsonify({
            "status": "error",
            "data": "bin id cannot be empty"
        }), 400
        

    try:
        success, stock_level = stock_transfer_svc(
            from_location_id, 
            to_location_id, 
            product_barcode, 
            quantity, 
            bin_id,
            reference,
            note,
            user_id
        )

        if not success:
                return jsonify({
                    "status": "error",
                    "data": stock_level
                }),409
        return jsonify({
            'status': "success",
            'stock_level': stock_level
        }), 200

    except Exception:
        traceback.print_exc()

        return jsonify({
            "status": "error",
            "data": "Internal server error"
        }), 500


@product_bp.route('/api/product/outbound', methods=['POST'])
@jwt_required()
def outbound_api():
    # get data from body
    data = request.get_json()  

    # Validate if body has content
    if data is None:
        return jsonify({
            "status": "error",
            "data": "Invalid or missing JSON data"
        }), 400

    # retriving datas
    from_location_id = data.get('from_location_id', "")
    product_barcode = data.get('product_barcode', "")
    quantity = data.get('quantity', "")
    reference = data.get('reference', "")
    note = data.get('note', "")
    user_id = get_jwt_identity()

    # validate json value
    if not isinstance(from_location_id, int) or not from_location_id:
        return jsonify({
            "status": "error",
            "data": "source location cannot be empty"
        }), 400

    if not isinstance(product_barcode, str) or not product_barcode:
        return jsonify({
            "status": "error",
            "data": "product cannot be empty"
        }), 400

    if not isinstance(quantity, int) or not quantity:
        return jsonify({
            "status": "error",
            "data": "quantity cannot be empty"
        }), 400
    
    try:
        success, stock_level = outbound_svc(
            from_location_id, 
            product_barcode, 
            quantity, 
            reference,
            note,
            user_id
        )

        if not success:
            return jsonify({
                "status": "error",
                "data": stock_level
            }),409
        return jsonify({
            'status': "success",
            'stock_level': stock_level
        }), 200

    except Exception:
        traceback.print_exc()

        return jsonify({
            "status": "error",
            "data": "Internal server error"
        }), 500

@product_bp.route('/api/product/inbound', methods=['POST'])
@jwt_required()
def inbound_api():
    # get data from body
    data = request.get_json()  

    # Validate if body has content
    if data is None:
        return jsonify({
            "status": "error",
            "data": "Invalid or missing JSON data"
        }), 400

    # retriving datas
    to_location_id = data.get('to_location_id', "")
    product_barcode = data.get('product_barcode', "")
    quantity = data.get('quantity', "")
    bin_id = data.get('bin_id', "")
    reference = data.get('reference', "")
    note = data.get('note', "")
    user_id = get_jwt_identity()

    # validate json value
    if not isinstance(to_location_id, int) or not to_location_id:
        return jsonify({
            "status": "error",
            "data": "source location cannot be empty"
        }), 400

    if not isinstance(product_barcode, str) or not product_barcode:
        return jsonify({
            "status": "error",
            "data": "product cannot be empty"
        }), 400

    if not isinstance(quantity, int) or not quantity:
        return jsonify({
            "status": "error",
            "data": "quantity cannot be empty"
        }), 400

    if not isinstance(bin_id, int) or not bin_id:
        return jsonify({
            "status": "error",
            "data": "bin id cannot be empty"
        }), 400
    
    try:
        success, stock_level = inbound_svc(
            to_location_id, 
            product_barcode, 
            quantity, 
            bin_id,
            reference,
            note,
            user_id
        )

        if not success:
            return jsonify({
                "status": "error",
                "data": stock_level
            }),409
        return jsonify({
            'status': "success",
            'stock_level': stock_level
        }), 200

    except Exception:
        traceback.print_exc()

        return jsonify({
            "status": "error",
            "data": "Internal server error"
        }), 500


@product_bp.route('/api/product/delete', methods=['DELETE'])
@jwt_required()
def del_stock_api():
    # Check for access 
    claims = get_jwt()
    if claims.get("role") == "user":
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
    location_id = data.get('location_id', "")
    product_barcode = data.get('product_barcode', "")
    reference = data.get('reference', "")
    note = data.get('note', "")
    user_id = get_jwt_identity()

    # validate json value
    if not isinstance(location_id, int) or not location_id:
        return jsonify({
            "status": "error",
            "data": "source location cannot be empty"
        }), 400

    if not isinstance(product_barcode, str) or not product_barcode:
        return jsonify({
            "status": "error",
            "data": "product cannot be empty"
        }), 400

    try:
        success = del_stock_svc(
            product_barcode,
            location_id,
            reference,
            note,
            user_id
        )

        if not success:
            return jsonify({
                "status": "error",
                "data": "deletion failed, please check if stock is 0"
            }),409
        return jsonify({
            "status": "success",
            "stock_level": f"successfully deleted product:{product_barcode}"
        }), 200
        
    except Exception:
        traceback.print_exc()

        return jsonify({
            "status": "error",
            "data": "Internal server error"
        }), 500


@product_bp.route('/api/product/add', methods=['POST'])
@jwt_required()
def add_stock_api():
    # Check for access 
    claims = get_jwt()
    if claims.get("role") == "user":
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
    location_id = data.get('location_id', "")
    product_barcode = data.get('product_barcode', "")
    quantity = data.get('quantity', "")
    bin_id = data.get('bin_id', "")
    reference = data.get('reference', "")
    note = data.get('note', "")
    user_id = get_jwt_identity()

    # validate json value
    if not isinstance(location_id, int) or not location_id:
        return jsonify({
            "status": "error",
            "data": "source location cannot be empty"
        }), 400

    if not isinstance(product_barcode, str) or not product_barcode:
        return jsonify({
            "status": "error",
            "data": "product cannot be empty"
        }), 400

    if not isinstance(quantity, int):
        return jsonify({
            "status": "error",
            "data": "quantity cannot be empty"
        }), 400

    if not isinstance(bin_id, int) or not bin_id:
        return jsonify({
            "status": "error",
            "data": "bin id cannot be empty"
        }), 400

    try:
        success, add_msg = add_stock_svc(
            product_barcode, 
            location_id, 
            quantity, 
            bin_id,
            reference,
            note,
            user_id
        )

        if not success:
            return jsonify({
                "status": "error",
                "data": add_msg
            }),409
        return jsonify({
            'status': "success",
            'data': add_msg
        }), 200

    except Exception:
        traceback.print_exc()

        return jsonify({
            "status": "error",
            "data": "Internal server error"
        }), 500

@product_bp.route('/api/product/<int:product_barcode>/summary', methods=['GET'])
@jwt_required()
def get_loc_by_prod_api(product_barcode):
    # Check for access 
    claims = get_jwt()
    if claims.get("role") == "user":
        return jsonify({
            "status": "error",
            "data": "Forbidden"
        }), 403

    # validate json value
    if not isinstance(product_barcode, int) or not product_barcode:
        return jsonify({
            "status": "error",
            "data": "product cannot be empty"
        }), 400

    try:
        success, result = get_location_by_product_svc(product_barcode)
        products = [prod.to_dict() for prod in result]

        if not success:
                return jsonify({
                    "status": "error",
                    "data": result
                }),409
        return jsonify({
            'status': "success",
            'product name': products[0]['name'],
            'products': products
        }), 200

    except Exception:
        traceback.print_exc()

        return jsonify({
            "status": "error",
            "data": "Internal server error"
        }), 500



@product_bp.route('/api/product/<int:product_barcode>/detail', methods=['GET'])
@jwt_required()
def get_prod_detail_by_id_api(product_barcode):
    # validate json value
    if not isinstance(product_barcode, int) or not product_barcode:
        return jsonify({
            "status": "error",
            "data": "product cannot be empty"
        }), 400
    try:
        success, result = get_product_detail_by_id_svc(product_barcode)
        products = [prod.to_dict() for prod in result]

        if not success:
                return jsonify({
                    "status": "error",
                    "data": result
                }),409
        return jsonify({
            'status': "success",
            'product': products
        }), 200

    except Exception:
        traceback.print_exc()

        return jsonify({
            "status": "error",
            "data": "Internal server error"
        }), 500



@product_bp.route('/api/product/update', methods=['PUT'])
@jwt_required()
def update_product_detail_by_id_api():
    # Check for access 
    claims = get_jwt()
    if claims.get("role") == "user":
        return jsonify({
            "status": "error",
            "data": "Forbidden"
        }), 403

    # get data from body
    data = request.get_json()  
    print("prod cont")
    print(data)
    # Validate if body has content
    if data is None:
        return jsonify({
            "status": "error",
            "data": "Invalid or missing JSON data"
        }), 400

    # retriving datas
    sku = data.get('sku', "")
    name = data.get('name', "")
    category = data.get('category', "")
    unit = data.get('unit', "")
    reorder_level = data.get('reorder_level', "")
    product_barcode = data.get('product_barcode', "")

    # validate json value
    if not isinstance(sku, str) or not sku:
        return jsonify({
            "status": "error",
            "data": "sku cannot be empty"
        }), 400

    if not isinstance(name, str) or not name:
        return jsonify({
            "status": "error",
            "data": "name cannot be empty"
        }), 400

    if not isinstance(category, str) or not category:
        return jsonify({
            "status": "error",
            "data": "category cannot be empty"
        }), 400

    if not isinstance(unit, str) or not unit:
        return jsonify({
            "status": "error",
            "data": "unit cannot be empty"
        }), 400
    if not isinstance(reorder_level, int) or not reorder_level:
        return jsonify({
            "status": "error",
            "data": "reorder_level cannot be empty"
        }), 400
    if not isinstance(product_barcode, int) or not product_barcode:
        return jsonify({
            "status": "error",
            "data": "product_barcode cannot be empty"
        }), 400

    try:
        success, update_msg = update_product_detail_by_id_svc(
            sku,
            name,
            category,
            unit,
            reorder_level,
            product_barcode
        )

        if not success:
            return jsonify({
                "status": "error",
                "data": update_msg
            }),409
        return jsonify({
            'status': "success",
            'data': update_msg
        }), 200

    except Exception:
        traceback.print_exc()

        return jsonify({
            "status": "error",
            "data": "Internal server error"
        }), 500



@product_bp.route('/api/all_products', methods=['GET'])
@jwt_required()
def get_all_products_api():

    # Check for access
    claims = get_jwt()
    if claims.get("role") == "user":
        return jsonify({
            "status": "error",
            "data": "Forbidden"
        }), 403

    try:
        success, result = get_all_products_svc()

        if not success:
            return jsonify({
                "status": "error",
                "data": result
            }), 404

        return jsonify({
            "status": "success",
            "products": [prod.to_dict() for prod in result]
        }), 200

    except Exception:
        traceback.print_exc()

        return jsonify({
            "status": "error",
            "data": "Internal server error"
        }), 500



# Low stock api
@product_bp.route('/api/products/low_stock', methods=['GET'])
@jwt_required()
def get_low_stock_api():
    return _get_products_by_status("Low Stock")


# Out of stock api
@product_bp.route('/api/products/out_of_stock', methods=['GET'])
@jwt_required()
def get_out_of_stock_api():
    return _get_products_by_status("Out of Stock")


def _get_products_by_status(stock_status):
    # Check for access
    claims = get_jwt()
    if claims.get("role") == "user":
        return jsonify({
            "status": "error",
            "data": "Forbidden"
        }), 403

    try:
        success, result = get_products_by_stock_status_svc(stock_status)

        if not success:
            return jsonify({
                "status": "error",
                "data": result
            }), 409

        return jsonify({
            "status": "success",
            "count": len(result),
            "products": [prod.to_dict() for prod in result]
        }), 200

    except Exception:
        traceback.print_exc()

        return jsonify({
            "status": "error",
            "data": "Internal server error"
        }), 500


@product_bp.route('/api/product/archive', methods=['PATCH'])
@jwt_required()
def archive_product_api():

    # Check user permission
    claims = get_jwt()

    if claims.get("role") == "user":
        return jsonify({
            "status": "error",
            "data": "Forbidden"
        }), 403

    # Get JSON data
    data = request.get_json()

    if data is None:
        return jsonify({
            "status": "error",
            "data": "Invalid or missing JSON data"
        }), 400

    product_barcode = data.get('product_barcode', '')

    # Validate barcode
    if not isinstance(product_barcode, str) or not product_barcode:
        return jsonify({
            "status": "error",
            "data": "Product barcode cannot be empty"
        }), 400

    try:
        success, message = archive_product_svc(product_barcode)

        if not success:
            return jsonify({
                "status": "error",
                "data": message
            }), 404

        return jsonify({
            "status": "success",
            "data": message
        }), 200

    except Exception:
        traceback.print_exc()

        return jsonify({
            "status": "error",
            "data": "Internal server error"
        }), 500

    