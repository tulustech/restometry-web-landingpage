#!/bin/sh
set -eu

repo_root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
temp_dir=$(mktemp -d)
trap 'rm -rf "$temp_dir"' EXIT HUP INT TERM

workspace="$temp_dir/workspace"
mock_bin="$temp_dir/bin"
docker_log="$temp_dir/docker.log"

mkdir -p "$workspace/common/data" "$workspace/common/public/assets" \
  "$workspace/common/secrets" "$workspace/build/package/public" "$mock_bin"
printf '%s\n%s\n' \
  'NEXT_PUBLIC_SITE_URL=https://verify.example.com' \
  'FIREBASE_SERVICE_ACCOUNT_JSON=restometry-firebase-adminsdk.json' \
  > "$workspace/common/.env"
printf '%s\n' '{"project_id":"demo"}' > "$workspace/common/secrets/restometry-firebase-adminsdk.json"
printf '%s\n' 'persistent asset' > "$workspace/common/public/assets/asset.txt"
printf '%s\n' 'services: {}' > "$workspace/build/package/docker-compose.yml"

cat > "$mock_bin/docker" <<'MOCK_DOCKER'
#!/bin/sh
printf '%s\n' "$*" >> "$DOCKER_LOG"
case "$*" in
  *'ps --status running --services'*) printf '%s\n' 'landing-page' ;;
esac
MOCK_DOCKER
chmod +x "$mock_bin/docker"

# 1. Standard deploy with common/secrets/ service account file
PATH="$mock_bin:$PATH" DOCKER_LOG="$docker_log" \
  sh "$repo_root/scripts/deploy-remote.sh" "$workspace" restometry .env \
  restometry:abc123-1 landing-page

test -f "$workspace/current/package/public/assets/asset.txt"
test -L "$workspace/current/secrets"
test -f "$workspace/current/secrets/restometry-firebase-adminsdk.json"
grep -F -- '-f package/docker-compose.yml' "$docker_log" >/dev/null
grep -F -- 'exec -T landing-page node -e' "$docker_log" >/dev/null
grep -F -- 'fs.accessSync("/app/data"' "$docker_log" >/dev/null

# 2. Deploy fails fast when FIREBASE_SERVICE_ACCOUNT_JSON references a missing .json file
mkdir -p "$workspace/build/package/public"
printf '%s\n' 'services: {}' > "$workspace/build/package/docker-compose.yml"
printf '%s\n%s\n' \
  'NEXT_PUBLIC_SITE_URL=https://verify.example.com' \
  'FIREBASE_SERVICE_ACCOUNT_JSON=missing-adminsdk.json' \
  > "$workspace/common/.env"

if PATH="$mock_bin:$PATH" DOCKER_LOG="$docker_log" \
  sh "$repo_root/scripts/deploy-remote.sh" "$workspace" restometry .env \
  restometry:abc123-2 landing-page 2>/dev/null; then
  echo "expected deploy-remote.sh to fail when referenced credential file is missing" >&2
  exit 1
fi
test ! -e "$workspace/previous"

# 3. Deploy succeeds with /app/secrets/<file> path in common/.env
printf '%s\n%s\n' \
  'NEXT_PUBLIC_SITE_URL=https://verify.example.com' \
  'FIREBASE_SERVICE_ACCOUNT_JSON=/app/secrets/restometry-firebase-adminsdk.json' \
  > "$workspace/common/.env"

PATH="$mock_bin:$PATH" DOCKER_LOG="$docker_log" \
  sh "$repo_root/scripts/deploy-remote.sh" "$workspace" restometry .env \
  restometry:abc123-3 landing-page

test -L "$workspace/current/secrets"

# 4. Deploy succeeds without common/secrets/ when using base64/inline credentials
rm -rf "$workspace/common/secrets"
mkdir -p "$workspace/build/package/public"
printf '%s\n' 'services: {}' > "$workspace/build/package/docker-compose.yml"
printf '%s\n%s\n' \
  'NEXT_PUBLIC_SITE_URL=https://verify.example.com' \
  'FIREBASE_SERVICE_ACCOUNT_JSON=eyJwcm9qZWN0X2lkIjoiZGVtbyJ9' \
  > "$workspace/common/.env"

PATH="$mock_bin:$PATH" DOCKER_LOG="$docker_log" \
  sh "$repo_root/scripts/deploy-remote.sh" "$workspace" restometry .env \
  restometry:abc123-4 landing-page

test -d "$workspace/current/secrets"
