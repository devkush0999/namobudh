#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
arch=${TARGETARCH:-arm64}
case "$arch" in arm64|amd64) ;; *) echo "Unsupported architecture" >&2; exit 1;; esac
version=$(git rev-parse --short=12 HEAD)
tag=${IMAGE_TAG:-namobudha-api:$version-$arch}
work=$(mktemp -d)
trap 'rm -f "$work/api" "$work/ca-certificates.crt"; rmdir "$work"' EXIT
ca=${CA_BUNDLE:-/etc/ssl/certs/ca-certificates.crt}
if [ ! -r "$ca" ]; then ca=/etc/ssl/cert.pem; fi
grep -q 'BEGIN CERTIFICATE' "$ca"
if grep -q 'PRIVATE KEY' "$ca"; then echo 'Refusing private key material' >&2; exit 1; fi
cp "$ca" "$work/ca-certificates.crt"
GOOS=linux GOARCH="$arch" CGO_ENABLED=0 go build -mod=vendor -trimpath -ldflags="-s -w -X main.version=$version" -o "$work/api" ./cmd/api
docker build --platform "linux/$arch" -t "$tag" -f Dockerfile "$work"
docker run --rm --network none --read-only --cap-drop ALL --platform "linux/$arch" "$tag" --version
