from flask import Flask, render_template, jsonify
from faker import Faker
import random
import time

app = Flask(__name__, static_folder="static", template_folder="templates")
fake = Faker()

# Helper to generate sample data
HONEYPOTS = ["Honeytrap", "Cowrie", "Ddospot", "Mailoney", "Redishoneypot", "Adbhoney", "Dionaea", "ConPot", "Ciscosaa", "Heralding"]

def gen_timeseries_points(n=24):
    base = int(time.time()) - n*3600
    pts = []
    for i in range(n):
        ts = (base + i*3600) * 1000  # ms
        pts.append({"t": ts, "attacks": random.randint(0, 2000), "unique_src": random.randint(0, 400)})
    return pts

def gen_top_honeypots():
    return [{"name": h, "count": random.randint(50, 14000)} for h in HONEYPOTS]

def gen_country_breakdown():
    countries = ["United States", "China", "United Kingdom", "Hong Kong", "The Netherlands", "Russia", "Botswana", "Germany"]
    return [{"country": c, "count": random.randint(0, 2000)} for c in countries]

def gen_port_histogram():
    ports = [22, 23, 25, 80, 443, 8080, 6379, 3306]
    return [{"port": p, "count": random.randint(0, 2000)} for p in ports]

def gen_map_points(n=30):
    pts = []
    for _ in range(n):
        lat = random.uniform(-60, 80)
        lon = random.uniform(-180, 180)
        pts.append({"lat": lat, "lon": lon, "count": random.randint(1, 500)})
    return pts

def gen_password_wordcloud():
    common = ["123456", "password", "root", "admin", "(empty)", "12345", "admin123", "qwerty", "oracle", "postgres"]
    words = []
    for w in common:
        words.append({"text": w, "size": random.randint(20, 120)})
    # add some randoms
    for _ in range(20):
        w = fake.user_name()
        words.append({"text": w, "size": random.randint(10, 50)})
    return words

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/data")
def api_data():
    data = {
        "total_attacks": sum(x["count"] for x in gen_top_honeypots()),
        "top_honeypots": gen_top_honeypots(),
        "timeseries": gen_timeseries_points(36),
        "countries": gen_country_breakdown(),
        "ports": gen_port_histogram(),
        "map": gen_map_points(40),
        "password_wordcloud": gen_password_wordcloud()
    }
    return jsonify(data)

if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
