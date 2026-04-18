#!/bin/bash
echo "Starting PulseSocial & AI Agents..."
docker compose build
docker compose up -d
echo "All services deployed! 🚀"
docker compose ps
