def select(plan):
    print("[Evaluator] Evaluating plan")
    return {"execute": plan.get("action"), "params": plan}
