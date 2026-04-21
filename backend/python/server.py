#!/usr/bin/env python3
"""
PaleToolBox Python Backend Server
Provides polynomial curve fitting using NumPy
"""

import json
import sys
import numpy as np
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def fit_polynomial(points, degree):
    """
    Fit a polynomial of given degree to the provided points.

    Args:
        points: List of dicts with 'x' and 'y' keys
        degree: Degree of polynomial

    Returns:
        Dictionary with coefficients and R² score
    """
    x = np.array([p['x'] for p in points])
    y = np.array([p['y'] for p in points])

    if len(x) < degree + 1:
        raise ValueError(f"Need at least {degree + 1} points for degree {degree} polynomial")

    coefficients = np.polyfit(x, y, degree)

    y_pred = np.polyval(coefficients, x)

    ss_res = np.sum((y - y_pred) ** 2)
    ss_tot = np.sum((y - np.mean(y)) ** 2)
    r2 = 1 - (ss_res / ss_tot) if ss_tot != 0 else 0

    return {
        'coefficients': coefficients.tolist(),
        'r2': float(r2)
    }


class RequestHandler(BaseHTTPRequestHandler):
    def do_POST(self):
        content_length = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(content_length).decode('utf-8')

        parsed_path = urlparse(self.path)

        if parsed_path.path == '/fit-polynomial':
            try:
                data = json.loads(body)
                points = data.get('points', [])
                degree = data.get('degree', 2)

                if not points:
                    self.send_error(400, "No points provided")
                    return

                result = fit_polynomial(points, degree)

                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps(result).encode('utf-8'))

                logger.info(f"Fitted polynomial of degree {degree} to {len(points)} points, R² = {result['r2']:.4f}")

            except ValueError as e:
                self.send_error(400, str(e))
            except Exception as e:
                logger.error(f"Error: {e}")
                self.send_error(500, str(e))
        else:
            self.send_error(404, "Endpoint not found")

    def do_GET(self):
        if self.path == '/health':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({'status': 'ok'}).encode('utf-8'))
        else:
            self.send_error(404, "Endpoint not found")

    def log_message(self, format, *args):
        logger.info(f"{self.address_string()} - {format % args}")


def run_server(port=8765):
    server_address = ('', port)
    httpd = HTTPServer(server_address, RequestHandler)
    logger.info(f"Python backend server running on port {port}")
    httpd.serve_forever()


if __name__ == '__main__':
    port = 8765
    if len(sys.argv) > 1:
        if sys.argv[1] == 'fit-polynomial':
            data = json.loads(sys.stdin.read())
            result = fit_polynomial(data.get('points', []), data.get('degree', 2))
            print(json.dumps(result))
            sys.exit(0)

    run_server(port)
