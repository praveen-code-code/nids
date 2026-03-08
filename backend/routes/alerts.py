from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import db
from models import Alert
from datetime import datetime

alerts_bp = Blueprint('alerts', __name__)

@alerts_bp.route('/', methods=['GET'])
@jwt_required()
def get_alerts():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    severity = request.args.get('severity')
    status = request.args.get('status')
    attack_type = request.args.get('attack_type')

    query = Alert.query
    if severity:
        query = query.filter_by(severity=severity)
    if status:
        query = query.filter_by(status=status)
    if attack_type:
        query = query.filter_by(attack_type=attack_type)

    pagination = query.order_by(Alert.timestamp.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )
    return jsonify({
        'alerts': [a.to_dict() for a in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': page
    })

@alerts_bp.route('/<int:alert_id>', methods=['GET'])
@jwt_required()
def get_alert(alert_id):
    alert = Alert.query.get_or_404(alert_id)
    return jsonify(alert.to_dict())

@alerts_bp.route('/<int:alert_id>/resolve', methods=['PUT'])
@jwt_required()
def resolve_alert(alert_id):
    user_id = get_jwt_identity()
    alert = Alert.query.get_or_404(alert_id)
    alert.status = 'resolved'
    alert.resolved_at = datetime.utcnow()
    alert.resolved_by = user_id
    db.session.commit()
    return jsonify({'message': 'Alert resolved', 'alert': alert.to_dict()})

@alerts_bp.route('/<int:alert_id>/investigate', methods=['PUT'])
@jwt_required()
def investigate_alert(alert_id):
    alert = Alert.query.get_or_404(alert_id)
    alert.status = 'investigating'
    db.session.commit()
    return jsonify({'message': 'Alert marked as investigating', 'alert': alert.to_dict()})

@alerts_bp.route('/bulk-resolve', methods=['PUT'])
@jwt_required()
def bulk_resolve():
    user_id = get_jwt_identity()
    data = request.get_json()
    alert_ids = data.get('alert_ids', [])
    Alert.query.filter(Alert.id.in_(alert_ids)).update(
        {'status': 'resolved', 'resolved_at': datetime.utcnow(), 'resolved_by': user_id},
        synchronize_session=False
    )
    db.session.commit()
    return jsonify({'message': f'{len(alert_ids)} alerts resolved'})
