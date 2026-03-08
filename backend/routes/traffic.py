from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from database import db
from models import NetworkTraffic
from datetime import datetime, timedelta
from sqlalchemy import func

traffic_bp = Blueprint('traffic', __name__)

@traffic_bp.route('/', methods=['GET'])
@jwt_required()
def get_traffic():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 50, type=int)
    anomaly_only = request.args.get('anomaly', 'false').lower() == 'true'

    query = NetworkTraffic.query
    if anomaly_only:
        query = query.filter_by(is_anomaly=True)

    pagination = query.order_by(NetworkTraffic.timestamp.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )
    return jsonify({
        'traffic': [t.to_dict() for t in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages
    })

@traffic_bp.route('/analyze', methods=['POST'])
@jwt_required()
def analyze_traffic():
    """Simulate ML-based traffic analysis"""
    data = request.get_json()
    # Simulate detection logic
    features = {
        'src_ip': data.get('src_ip'),
        'dst_ip': data.get('dst_ip'),
        'src_port': data.get('src_port'),
        'dst_port': data.get('dst_port'),
        'protocol': data.get('protocol'),
        'bytes': data.get('bytes', 0),
        'packets': data.get('packets', 0),
        'duration': data.get('duration', 0)
    }

    import random
    is_anomaly = random.random() > 0.7
    confidence = random.uniform(0.65, 0.99) if is_anomaly else random.uniform(0.1, 0.4)

    attack_types = ['DDoS', 'Port Scan', 'SQL Injection', 'Brute Force', 'XSS', None]
    detected_attack = random.choice(attack_types[:4]) if is_anomaly else None

    return jsonify({
        'is_anomaly': is_anomaly,
        'confidence': round(confidence, 4),
        'attack_type': detected_attack,
        'features': features,
        'recommendation': 'Block IP' if confidence > 0.9 else 'Monitor' if is_anomaly else 'Normal'
    })

@traffic_bp.route('/protocols', methods=['GET'])
@jwt_required()
def protocol_stats():
    results = db.session.query(
        NetworkTraffic.protocol,
        func.count(NetworkTraffic.id).label('count'),
        func.sum(NetworkTraffic.bytes_in + NetworkTraffic.bytes_out).label('total_bytes')
    ).group_by(NetworkTraffic.protocol).all()

    return jsonify([{
        'protocol': r[0],
        'count': r[1],
        'total_bytes': r[2] or 0
    } for r in results])
