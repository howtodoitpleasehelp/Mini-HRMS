import os
from dotenv import load_dotenv
from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from routes.employees import employees_bp
from routes.salary import salary_bp
from routes.attendance import attendance_bp
from routes.payroll import payroll_bp
from routes.dashboard import dashboard_bp
from routes.login import login_bp

load_dotenv()
app = Flask(__name__)
CORS(app)

app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY")
jwt = JWTManager(app)


app.register_blueprint(employees_bp)
app.register_blueprint(salary_bp)
app.register_blueprint(attendance_bp)
app.register_blueprint(payroll_bp)
app.register_blueprint(dashboard_bp)
app.register_blueprint(login_bp)

if __name__ == "__main__":
    app.run(debug=True)

