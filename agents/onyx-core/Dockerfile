FROM python:3.10-slim
WORKDIR /app
COPY . .
ENV PYTHONUNBUFFERED=1

# ONYX points to other agents via internal Docker networking
ENV OPENCLAW_URL=http://openclaw-runtime:3001/run
ENV OASIS_URL=http://oasis-sim:3002/simulate

# In the python server.py, the script connects to 0.0.0.0:3003
EXPOSE 3003
CMD ["python", "server.py"]
