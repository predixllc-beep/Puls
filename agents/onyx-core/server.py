from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import planner
import evaluator
import memory
import executor
import os
import urllib.request

APP_GATEWAY_URL = os.environ.get("APP_URL", "http://127.0.0.1:3000")

def logToDB(action, input_data, output_data):
    try:
        url = f"{APP_GATEWAY_URL}/api/ai/internal-log"
        req_data = json.dumps({
            "agent_name": "ONYX_Core",
            "action": action,
            "input": input_data,
            "output": output_data
        }).encode('utf-8')
        
        req = urllib.request.Request(url, data=req_data, headers={'Content-Type': 'application/json'}, method='POST')
        urllib.request.urlopen(req, timeout=3)
    except Exception as e:
        print(json.dumps({"level": "error", "message": f"Backup DB Sync Failed: {str(e)}"}))

class OnyxHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/health':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"status": "healthy", "service": "onyx"}).encode('utf-8'))
            return
        self.send_response(404)
        self.end_headers()

    def do_POST(self):
        content_length = int(self.headers.get('Content-Length', 0))
        post_data = self.rfile.read(content_length)
        state = json.loads(post_data.decode('utf-8'))
        
        print(json.dumps({"level": "info", "message": "--- ONYX CORE LOOP START ---"}))
        plan = planner.generate(state)
        decision = evaluator.select(plan)
        result = executor.run(decision)
        memory.store(result)
        
        logToDB("core_loop_orchestration", state, result)
        
        print(json.dumps({"level": "info", "message": "--- ONYX CORE LOOP END ---"}))

        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps(result).encode('utf-8'))

if __name__ == '__main__':
    server = HTTPServer(('0.0.0.0', 3003), OnyxHandler)
    print("ONYX orchestrator running on localhost:3003")
    server.serve_forever()
