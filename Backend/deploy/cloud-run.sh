#!/usr/bin/env bash
# Deploys this backend to Google Cloud Run. Made for Google Cloud Shell, see
# docs/deploy-google-cloud.md. Safe to run again: it updates what is there.
#
#   bash deploy/cloud-run.sh
#
# Settings: ENV_FILE (default ~/.env), REGION, SERVICE, DEMO_MODE, FRONTEND_URL.
set -euo pipefail
cd "$(dirname "$0")/.."

SERVICE="${SERVICE:-saaf-karachi-api}"
REGION="${REGION:-asia-south1}" # Mumbai, the region closest to Karachi.
ENV_FILE="${ENV_FILE:-$HOME/.env}"
DEMO_MODE="${DEMO_MODE:-true}"

stop() {
  echo "RUK GAYA: $*" >&2
  exit 1
}

# Prints one value of the .env file. The file is read as text and never executed.
read_env() {
  sed -nE "s/^$1=(.*)$/\1/p" "$ENV_FILE" | tail -n 1 | tr -d '\r' | sed -E "s/^[\"'](.*)[\"']$/\1/"
}

[ -f "$ENV_FILE" ] || stop "$ENV_FILE nahi mili. Cloud Shell mein apni Backend/.env upload karein."
PROJECT="$(gcloud config get-value project 2>/dev/null)"
[ -n "$PROJECT" ] || stop "Pehle project chunein: gcloud config set project <PROJECT_ID>"
[ -z "$(git status --porcelain --untracked-files=no -- .)" ] || stop "Code commit se mukhtalif hai."
COMMIT="$(git rev-parse HEAD)"

for name in MONGODB_URI CLOUDINARY_CLOUD_NAME CLOUDINARY_API_KEY CLOUDINARY_API_SECRET; do
  [ -n "$(read_env "$name")" ] || stop "$ENV_FILE mein $name khaali hai."
done
case "$(read_env MONGODB_URI)" in
  *localhost* | *127.0.0.1*) stop "MONGODB_URI is computer ka hai. Atlas wala address chahiye." ;;
esac

NUMBER="$(gcloud projects describe "$PROJECT" --format='value(projectNumber)')"
# Until the frontend has an address, only the API's own address is allowed, which
# means that no other website can call it from a browser.
CORS="${FRONTEND_URL:-https://$SERVICE-$NUMBER.$REGION.run.app}"
CORS="${CORS%/}"

cat <<SUMMARY

Project : $PROJECT
Service : $SERVICE ($REGION), sab ke liye khula
Commit  : $(git log -1 --format='%h %s')
Frontend: ${FRONTEND_URL:-abhi koi nahi}
Demo    : DEMO_MODE=$DEMO_MODE

Yeh production deploy hai, aur isi commit ko chalne ki ijazat deta hai.
SUMMARY
read -r -p "Deploy karne ke liye 'haan' likhein: " answer
[ "$answer" = "haan" ] || stop "Kuch deploy nahi hua."

echo "== 1/4 Google services on ho rahi hain"
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com \
  secretmanager.googleapis.com --quiet

echo "== 2/4 Accounts aur ijazat"
# The server runs as its own account, which may read these secrets and nothing else.
RUNTIME="$SERVICE@$PROJECT.iam.gserviceaccount.com"
if ! gcloud iam service-accounts describe "$RUNTIME" >/dev/null 2>&1; then
  gcloud iam service-accounts create "$SERVICE" --display-name="Saaf Karachi API" --quiet
  sleep 10 # A new account is not visible everywhere at once.
fi
BUILDER="$NUMBER-compute@developer.gserviceaccount.com"
gcloud projects add-iam-policy-binding "$PROJECT" --member="serviceAccount:$BUILDER" \
  --role=roles/run.builder --condition=None --quiet >/dev/null

echo "== 3/4 Secrets"
SECRETS=()
# Stores a value under a name, unless it is already the newest version.
save_secret() {
  local name="$1" value="$2"
  gcloud secrets describe "$name" >/dev/null 2>&1 ||
    gcloud secrets create "$name" --replication-policy=automatic --quiet
  if [ "$(gcloud secrets versions access latest --secret="$name" 2>/dev/null || true)" != "$value" ]; then
    printf '%s' "$value" | gcloud secrets versions add "$name" --data-file=- --quiet >/dev/null
  fi
  gcloud secrets add-iam-policy-binding "$name" --member="serviceAccount:$RUNTIME" \
    --role=roles/secretmanager.secretAccessor --quiet >/dev/null
  SECRETS+=("$name=$name:latest")
  echo "   $name"
}
for name in MONGODB_URI CLOUDINARY_CLOUD_NAME CLOUDINARY_API_KEY CLOUDINARY_API_SECRET GEMINI_API_KEY; do
  value="$(read_env "$name")"
  [ -z "$value" ] || save_secret "$name" "$value"
done
# Production gets its own keys, made here once. Those of the laptop are not used.
for name in JWT_ACCESS_SECRET JWT_REFRESH_SECRET; do
  value="$(gcloud secrets versions access latest --secret="$name" 2>/dev/null || true)"
  save_secret "$name" "${value:-$(openssl rand -hex 48)}"
done

echo "== 4/4 Build aur deploy (chand minute)"
ENV_VARS="NODE_ENV=production|TRUST_PROXY_HOPS=1|CORS_ORIGINS=$CORS|DEMO_MODE=$DEMO_MODE"
ENV_VARS+="|RELEASE_COMMIT=$COMMIT|RELEASE_APPROVED_COMMIT=$COMMIT"
GEMINI_MODEL="$(read_env GEMINI_MODEL)"
[ -z "$GEMINI_MODEL" ] || ENV_VARS+="|GEMINI_MODEL=$GEMINI_MODEL"

# One instance: rate limits and the weather cache live in the memory of the process.
gcloud run deploy "$SERVICE" --source . --region "$REGION" --service-account "$RUNTIME" \
  --allow-unauthenticated --max-instances 1 --memory 1Gi --timeout 120 \
  --set-env-vars "^|^$ENV_VARS" --set-secrets "$(IFS=, && echo "${SECRETS[*]}")" --quiet ||
  stop "Deploy nahi hua. docs/deploy-google-cloud.md mein 'Agar masla aaye' dekhein."

URL="$(gcloud run services describe "$SERVICE" --region "$REGION" --format='value(status.url)')"
curl -fsS --retry 5 --retry-all-errors "$URL/ready" >/dev/null || stop "$URL/ready ne jawab nahi diya."
cat <<DONE

HO GAYA. Server tayyar hai: $URL/ready
Frontend mein yeh lagayein: VITE_API_BASE_URL=$URL/api/v1
Ab Cloud Shell se passwords wali file hata dein: rm "$ENV_FILE"

Frontend ka address milne par use ijazat dein:
gcloud run services update $SERVICE --region $REGION --update-env-vars CORS_ORIGINS=https://<frontend>
DONE
