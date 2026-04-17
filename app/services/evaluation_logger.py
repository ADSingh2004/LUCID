import os
import json
import time
from datetime import datetime
from app.core.config import settings

class EvaluationLogger:
    def __init__(self):
        self.logs_dir = settings.LOGS_PATH
        if not os.path.exists(self.logs_dir):
            os.makedirs(self.logs_dir, exist_ok=True)
        self.log_file = os.path.join(self.logs_dir, "evaluation.jsonl")

    def log_task(self, log_data: dict):
        """
        Appends a single JSON line to the evaluation.jsonl file.
        `log_data` should contain key metrics like mode, execution time, confidence, etc.
        """
        log_data["timestamp"] = datetime.utcnow().isoformat() + "Z"
        try:
            with open(self.log_file, "a", encoding="utf-8") as f:
                f.write(json.dumps(log_data) + "\n")
        except Exception as e:
            print(f"[EvaluationLogger] Failed to write log: {e}")
