memory_store = []

def store(result):
    print(f"[Memory] Storing result: {result}")
    memory_store.append(result)
    
def get():
    return memory_store
