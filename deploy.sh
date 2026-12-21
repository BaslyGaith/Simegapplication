#!/bin/bash
# ============================================================
# SIMEG - Script de déploiement sur VM 10.6.140.123
# Auteur : Gaith Basly
# Usage  : bash deploy.sh
# ============================================================

set -e

echo "============================================"
echo "  SIMEG - Déploiement sur VM 10.6.140.123"
echo "============================================"

# --- 1. Vérification Docker ---
if ! command -v docker &> /dev/null; then
    echo "[INFO] Installation de Docker..."
    curl -fsSL https://get.docker.com | sh
    sudo usermod -aG docker $USER
    echo "[OK] Docker installé. Reconnectez-vous puis relancez ce script."
    exit 0
fi

if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "[INFO] Installation de docker-compose..."
    sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" \
        -o /usr/local/bin/docker-compose
    sudo chmod +x /usr/local/bin/docker-compose
fi

echo "[OK] Docker $(docker --version)"

# --- 2. Arrêt des conteneurs existants ---
echo "[INFO] Arrêt des anciens conteneurs..."
docker compose down --remove-orphans 2>/dev/null || true

# --- 3. Nettoyage des images précédentes (optionnel) ---
echo "[INFO] Suppression des anciennes images SIMEG..."
docker rmi pfe1-simeg-frontend pfe1-simeg-backend 2>/dev/null || true

# --- 4. Build et lancement ---
echo "[INFO] Build et démarrage des conteneurs..."
docker compose up --build -d

# --- 5. Attente démarrage ---
echo "[INFO] Attente du démarrage (60s pour Spring Boot + MySQL init)..."
sleep 60

# --- 6. Vérification des conteneurs ---
echo ""
echo "=== STATUT DES CONTENEURS ==="
docker compose ps

echo ""
echo "=== LOGS BACKEND (30 dernières lignes) ==="
docker compose logs --tail=30 simeg-backend

echo ""
echo "============================================"
echo "  SIMEG est accessible sur :"
echo "  http://10.6.140.123"
echo "  API : http://10.6.140.123/api"
echo "============================================"
