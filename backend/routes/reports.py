from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from database import db
from models import Alert, NetworkTraffic
from datetime import datetime, timedelta
from sqlalchemy import func

reports_bp = Blueprint('reports', __name__)

@reports_bp.route('/summary', methods=['GET'])
@jwt_required()
def summary_report():
    now = datetime.utcnow()
    week_ago = now - timedelta(days=7)

    total_this_week = Alert.query.filter(Alert.timestamp >= week_ago).count()
    critical_this_week = Alert.query.filter(
        Alert.timestamp >= week_ago,
        Alert.severity == 'critical'
    ).count()

    by_day = []
    for i in range(7):
        day = now - timedelta(days=6 - i)
        start = day.replace(hour=0, minute=0, second=0)
        end = start + timedelta(days=1)
        count = Alert.query.filter(
            Alert.timestamp >= start,
            Alert.timestamp < end
        ).count()
        by_day.append({'date': day.strftime('%Y-%m-%d'), 'alerts': count})

    attack_breakdown = db.session.query(
        Alert.attack_type,
        func.count(Alert.id).label('count')
    ).filter(Alert.timestamp >= week_ago).group_by(Alert.attack_type).all()

    return jsonify({
        'period': '7 days',
        'total_alerts': total_this_week,
        'critical_alerts': critical_this_week,
        'resolved': Alert.query.filter(
            Alert.timestamp >= week_ago,
            Alert.status == 'resolved'
        ).count(),
        'by_day': by_day,
        'attack_breakdown': [{'type': r[0], 'count': r[1]} for r in attack_breakdown],
        'top_protocols': ['TCP', 'UDP', 'HTTP', 'HTTPS'],
        'generated_at': now.isoformat()
    })
