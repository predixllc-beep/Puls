import json
import urllib.request
import urllib.error

def generate(state):
    print("[Planner] Generating plan from state")
    return {"action": "analyze", "content": state.get("content")}
