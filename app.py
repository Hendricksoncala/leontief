from flask import Flask, render_template, request, jsonify
import numpy as np

app = Flask(__name__)


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/calculate", methods=["POST"])
def calculate():
    data = request.get_json()

    try:
        A = np.array(data["A"], dtype=float)
        d = np.array(data["d"], dtype=float)

        if A.shape != (3, 3):
            return jsonify({"error": "La matriz A debe ser 3×3"}), 400
        if d.shape != (3,):
            return jsonify({"error": "El vector d debe tener 3 elementos"}), 400

        col_sums = A.sum(axis=0)
        if np.any(col_sums >= 1):
            return jsonify({
                "error": f"Columna(s) con suma ≥ 1 detectada. El modelo requiere que cada columna de A sume < 1 para garantizar viabilidad económica."
            }), 400

        I = np.eye(3)
        I_minus_A = I - A

        det = np.linalg.det(I_minus_A)
        if abs(det) < 1e-10:
            return jsonify({"error": "La matriz (I−A) es singular — no existe solución única"}), 400

        inv = np.linalg.inv(I_minus_A)
        x = inv @ d

        if np.any(x < 0):
            return jsonify({"error": "La solución contiene valores negativos — revisa los coeficientes"}), 400

        d_20 = d * 1.2
        x_20 = inv @ d_20

        multipliers = inv.sum(axis=0).tolist()

        return jsonify({
            "x": x.tolist(),
            "x_20": x_20.tolist(),
            "inv": inv.tolist(),
            "I_minus_A": I_minus_A.tolist(),
            "det": float(det),
            "multipliers": multipliers,
            "total": float(x.sum()),
            "total_20": float(x_20.sum()),
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    print("\n  Modelo de Insumo-Producto de Leontief")
    print("  Abre en tu navegador: http://localhost:5000\n")
    app.run(debug=True, port=5000)
