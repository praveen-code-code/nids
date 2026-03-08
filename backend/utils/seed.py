from models import User, Alert, NetworkTraffic, MLModel
from database import db
from datetime import datetime, timedelta
import random

ATTACK_TYPES = ['DDoS', 'Port Scan', 'SQL Injection', 'Brute Force', 'XSS Attack',
                'Man-in-the-Middle', 'ARP Spoofing', 'DNS Tunneling', 'Command Injection']
SEVERITIES = ['critical', 'high', 'medium', 'low']
PROTOCOLS = ['TCP', 'UDP', 'HTTP', 'HTTPS', 'FTP', 'SSH', 'DNS', 'ICMP']
COUNTRIES = ['China', 'Russia', 'USA', 'Germany', 'Brazil', 'India', 'Unknown', 'Netherlands']
IPS = ['192.168.1.', '10.0.0.', '172.16.0.', '203.0.113.', '198.51.100.']

def random_ip():
    prefix = random.choice(IPS)
    return prefix + str(random.randint(1, 254))

def seed_data():
    if User.query.count() > 0:
        return

    # Users
    admin = User(username='admin', email='admin@nids.local', role='admin')
    admin.set_password('admin123')
    analyst = User(username='analyst', email='analyst@nids.local', role='analyst')
    analyst.set_password('analyst123')
    db.session.add_all([admin, analyst])

    # ML Models
    models = [
        MLModel(name='Random Forest v2.1', algorithm='Random Forest',
                accuracy=0.967, precision=0.954, recall=0.971, f1_score=0.962,
                is_active=True, training_samples=125000),
        MLModel(name='LSTM Anomaly Detector', algorithm='LSTM Neural Network',
                accuracy=0.943, precision=0.931, recall=0.958, f1_score=0.944,
                training_samples=98000),
        MLModel(name='Isolation Forest', algorithm='Isolation Forest',
                accuracy=0.891, precision=0.876, recall=0.903, f1_score=0.889,
                training_samples=75000),
        MLModel(name='SVM Classifier', algorithm='Support Vector Machine',
                accuracy=0.912, precision=0.905, recall=0.921, f1_score=0.913,
                training_samples=88000),
    ]
    db.session.add_all(models)

    # Alerts (200 sample alerts)
    now = datetime.utcnow()
    alerts = []
    for i in range(200):
        ts = now - timedelta(hours=random.randint(0, 168))
        sev = random.choices(SEVERITIES, weights=[10, 25, 40, 25])[0]
        attack = random.choice(ATTACK_TYPES)
        alerts.append(Alert(
            timestamp=ts,
            src_ip=random_ip(),
            dst_ip='10.0.0.' + str(random.randint(1, 50)),
            src_port=random.randint(1024, 65535),
            dst_port=random.choice([80, 443, 22, 3306, 8080, 21, 53]),
            protocol=random.choice(PROTOCOLS),
            attack_type=attack,
            severity=sev,
            status=random.choices(['open', 'investigating', 'resolved'], weights=[50, 20, 30])[0],
            description=f'Detected {attack} from {random_ip()}. Immediate attention required.',
            ml_confidence=round(random.uniform(0.7, 0.99), 4),
            bytes_transferred=random.randint(1000, 10000000),
            packets=random.randint(10, 50000),
            country=random.choice(COUNTRIES)
        ))
    db.session.add_all(alerts)

    # Network Traffic (500 records)
    traffic = []
    for i in range(500):
        ts = now - timedelta(minutes=random.randint(0, 10080))
        traffic.append(NetworkTraffic(
            timestamp=ts,
            src_ip=random_ip(),
            dst_ip='10.0.0.' + str(random.randint(1, 50)),
            src_port=random.randint(1024, 65535),
            dst_port=random.choice([80, 443, 22, 3306, 8080]),
            protocol=random.choice(PROTOCOLS),
            bytes_in=random.randint(500, 5000000),
            bytes_out=random.randint(200, 2000000),
            packets_in=random.randint(5, 10000),
            packets_out=random.randint(3, 8000),
            duration=round(random.uniform(0.1, 300.0), 3),
            flags=random.choice(['SYN', 'ACK', 'FIN', 'RST', 'SYN-ACK', 'PSH-ACK']),
            is_anomaly=random.random() < 0.15
        ))
    db.session.add_all(traffic)
    db.session.commit()
    print("✅ Database seeded successfully!")
