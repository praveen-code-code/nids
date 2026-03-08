from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import Config
from database import db
from routes.auth import auth_bp
from routes.dashboard import dashboard_bp
from routes.alerts import alerts_bp
from routes.traffic import traffic_bp
from routes.reports import reports_bp
import logging

logging.basicConfig(level=logging.INFO)

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(app, resources={r"/api/*": {"origins": "*"}})
    JWTManager(app)
    db.init_app(app)

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')
    app.register_blueprint(alerts_bp, url_prefix='/api/alerts')
    app.register_blueprint(traffic_bp, url_prefix='/api/traffic')
    app.register_blueprint(reports_bp, url_prefix='/api/reports')

    with app.app_context():
        db.create_all()
        from utils.seed import seed_data
        seed_data()

    return app

app = create_app()

if __name__ == '__main__':
    app.run(debug=True, port=5000)
