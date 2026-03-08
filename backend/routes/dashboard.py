from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from database import db
from models import Alert, NetworkTraffic, MLModel
from datetime import datetime, timedelta
from sqlalchemy import func, desc
import random

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_stats():
    total_alerts = Alert.query.count()
    critical_alerts = Alert.query.filter_by(severity='critical', status='open').count()
    high_alerts = Alert.query.filter_by(severity='high', status='open').count()
    resolved_today = Alert.query.filter(
        Alert.status == 'resolved',
        Alert.resolved_at >= datetime.utcnow().replace(hour=0, minute=0, second=0)
    ).count()

    total_traffic = db.session.query(
        func.sum(NetworkTraffic.bytes_in + NetworkTraffic.bytes_out)
    ).scalar() or 0

    active_model = MLModel.query.filter_by(is_active=True).first()

    return jsonify({
        'total_alerts': total_alerts,
        'critical_alerts': critical_alerts,
        'high_alerts': high_alerts,
        'open_alerts': Alert.query.filter_by(status='open').count(),
        'resolved_today': resolved_today,
        'total_traffic_gb': round(total_traffic / (1024**3), 2),
        'threats_blocked': critical_alerts + high_alerts,
        'model_accuracy': active_model.accuracy if active_model else 0.0,
        'anomalies_detected': NetworkTraffic.query.filter_by(is_anomaly=True).count()
    })

@dashboard_bp.route('/alerts-timeline', methods=['GET'])
@jwt_required()
def alerts_timeline():
    now = datetime.utcnow()
    data = []
    for i in range(24):
        hour_start = now - timedelta(hours=23 - i)
        hour_end = hour_start + timedelta(hours=1)
        count = Alert.query.filter(
            Alert.timestamp >= hour_start,
            Alert.timestamp < hour_end
        ).count()
        data.append({
            'hour': hour_start.strftime('%H:00'),
            'alerts': count,
            'critical': Alert.query.filter(
                Alert.timestamp >= hour_start,
                Alert.timestamp < hour_end,
                Alert.severity == 'critical'
            ).count()
        })
    return jsonify(data)

@dashboard_bp.route('/attack-types', methods=['GET'])
@jwt_required()
def attack_types():
    results = db.session.query(
        Alert.attack_type,
        func.count(Alert.id).label('count')
    ).group_by(Alert.attack_type).order_by(desc('count')).limit(8).all()

    return jsonify([{'name': r[0], 'value': r[1]} for r in results])

@dashboard_bp.route('/severity-distribution', methods=['GET'])
@jwt_required()
def severity_distribution():
    results = db.session.query(
        Alert.severity,
        func.count(Alert.id).label('count')
    ).group_by(Alert.severity).all()

    colors = {'critical': '#ef4444', 'high': '#f97316', 'medium': '#eab308', 'low': '#22c55e'}
    return jsonify([{
        'name': r[0].capitalize(),
        'value': r[1],
        'color': colors.get(r[0], '#6b7280')
    } for r in results])

@dashboard_bp.route('/traffic-stats', methods=['GET'])
@jwt_required()
def traffic_stats():
    now = datetime.utcnow()
    data = []
    for i in range(7):
        day = now - timedelta(days=6 - i)
        day_start = day.replace(hour=0, minute=0, second=0)
        day_end = day_start + timedelta(days=1)
        bytes_in = db.session.query(func.sum(NetworkTraffic.bytes_in)).filter(
            NetworkTraffic.timestamp >= day_start,
            NetworkTraffic.timestamp < day_end
        ).scalar() or 0
        bytes_out = db.session.query(func.sum(NetworkTraffic.bytes_out)).filter(
            NetworkTraffic.timestamp >= day_start,
            NetworkTraffic.timestamp < day_end
        ).scalar() or 0
        data.append({
            'day': day.strftime('%a'),
            'inbound': round(bytes_in / (1024**2), 2),
            'outbound': round(bytes_out / (1024**2), 2)
        })
    return jsonify(data)

@dashboard_bp.route('/top-attackers', methods=['GET'])
@jwt_required()
def top_attackers():
    results = db.session.query(
        Alert.src_ip,
        func.count(Alert.id).label('count'),
        Alert.country
    ).group_by(Alert.src_ip, Alert.country).order_by(desc('count')).limit(5).all()

    return jsonify([{
        'ip': r[0],
        'attacks': r[1],
        'country': r[2]
    } for r in results])

@dashboard_bp.route('/models', methods=['GET'])
@jwt_required()
def get_models():
    models = MLModel.query.all()
    return jsonify([m.to_dict() for m in models])
