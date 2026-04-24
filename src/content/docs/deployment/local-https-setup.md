---
title: "Local HTTPS Development Setup"
---



Get **trusted** HTTPS certificates for local development using mkcert + Caddy.

## Why Local HTTPS?

- Test HTTPS-only features (Service Workers, HTTP/3, etc.)
- Match production environment
- No browser security warnings
- Test with real certificates

## Method 1: Self-Signed (Quick)

### 1. Update Caddyfile

```caddy
chat.local {
    tls internal  # Self-signed cert
    reverse_proxy faster-chat:8787
    encode gzip zstd
}
```

### 2. Add to /etc/hosts

```bash
echo "127.0.0.1 chat.local" | sudo tee -a /etc/hosts
```

### 3. Restart Caddy

```bash
docker compose -f docker-compose.yml -f docker-compose.caddy.yml restart caddy
```

### 4. Access

https://chat.local

**Note:** Browser will show security warning - click "Advanced" → "Proceed"

---

## Method 2: mkcert (Trusted Certificates - Recommended!)

### 1. Install mkcert

**Arch Linux:**
```bash
sudo pacman -S mkcert nss
```

**Debian/Ubuntu:**
```bash
sudo apt install libnss3-tools
curl -JLO "https://dl.filippo.io/mkcert/latest?for=linux/amd64"
chmod +x mkcert-v*-linux-amd64
sudo mv mkcert-v*-linux-amd64 /usr/local/bin/mkcert
```

**macOS:**
```bash
brew install mkcert
```

### 2. Create Local Certificate Authority

```bash
mkcert -install
```

This installs a local CA in your system trust store - all browsers will trust it!

### 3. Generate Certificates

```bash
cd /home/mikekey/Projects/1_React/faster-chat

# Create certs directory
mkdir -p certs

# Generate cert for chat.local
mkcert -cert-file certs/cert.pem -key-file certs/key.pem \
  chat.local localhost 127.0.0.1 ::1
```

### 4. Update Caddyfile

```caddy
chat.local {
    tls /etc/caddy/certs/cert.pem /etc/caddy/certs/key.pem
    reverse_proxy faster-chat:8787

    encode gzip zstd

    # Optional: Security headers
    header {
        Strict-Transport-Security "max-age=31536000"
        X-Content-Type-Options "nosniff"
    }
}

# Also work with localhost HTTPS
localhost {
    tls /etc/caddy/certs/cert.pem /etc/caddy/certs/key.pem
    reverse_proxy faster-chat:8787
}
```

### 5. Mount Certificates in Docker

Update `docker-compose.caddy.yml`:

```yaml
services:
  caddy:
    image: caddy:2-alpine
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
      - "443:443/udp"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
      - ./certs:/etc/caddy/certs:ro  # Add this line
      - caddy-data:/data
      - caddy-config:/config
    depends_on:
      - faster-chat
```

### 6. Add to /etc/hosts

```bash
echo "127.0.0.1 chat.local" | sudo tee -a /etc/hosts
```

### 7. Restart Everything

```bash
docker compose -f docker-compose.yml -f docker-compose.caddy.yml down
docker compose -f docker-compose.yml -f docker-compose.caddy.yml up -d
```

### 8. Access with Trusted HTTPS

- https://chat.local ✅ No warnings!
- https://localhost ✅ Fully trusted!

---

## Method 3: LAN Access (Other Devices)

Want to access from phone/tablet on your local network?

### 1. Find Your LAN IP

```bash
ip addr show | grep "inet 192.168"
# Example: 192.168.1.100
```

### 2. Generate Cert for LAN IP

```bash
mkcert -cert-file certs/cert.pem -key-file certs/key.pem \
  chat.local localhost 127.0.0.1 ::1 \
  192.168.1.100  # Your actual LAN IP
```

### 3. Update Caddyfile

```caddy
chat.local, localhost, 192.168.1.100 {
    tls /etc/caddy/certs/cert.pem /etc/caddy/certs/key.pem
    reverse_proxy faster-chat:8787
}
```

### 4. Access from Other Devices

On your phone/tablet, install the mkcert CA certificate:

```bash
# On your computer, get the CA cert
cat "$(mkcert -CAROOT)/rootCA.pem"

# Copy output, paste into a file on your phone
# Install it in Settings → Security → Install Certificate
```

Then access: **https://192.168.1.100**

---

## Method 4: Tailscale + Let's Encrypt (Real Certs!)

If you use Tailscale, you can get **real** Let's Encrypt certificates for your tailnet domain!

### 1. Enable HTTPS in Tailscale

```bash
# Enable MagicDNS and HTTPS certificates in Tailscale admin
```

### 2. Update Caddyfile

```caddy
your-machine-name.your-tailnet.ts.net {
    # Caddy automatically gets Let's Encrypt cert!
    reverse_proxy faster-chat:8787
}
```

### 3. Access from Anywhere on Tailnet

https://your-machine-name.your-tailnet.ts.net

**Real certificate, works everywhere on your Tailscale network!**

---

## Troubleshooting

### Certificate Not Trusted

If mkcert-generated certs aren't trusted:

```bash
# Reinstall CA
mkcert -uninstall
mkcert -install

# Restart browser completely (not just refresh)
```

### Caddy Not Finding Certificates

Check file permissions:
```bash
ls -la certs/
# Should be readable by all
chmod 644 certs/*.pem
```

Check Docker mount:
```bash
docker exec faster-chat-caddy-1 ls -la /etc/caddy/certs/
```

### Chrome Still Shows Warning

Chrome caches HSTS. Clear it:
```
chrome://net-internals/#hsts
→ Delete domain security policies for "chat.local"
```

### Firefox Won't Trust mkcert

Firefox uses its own certificate store:
```bash
# Find your Firefox profile
ls ~/.mozilla/firefox/

# mkcert should auto-install, but verify:
certutil -d sql:~/.mozilla/firefox/PROFILE.default -L
```

---

## Quick Reference

| Method | Trust Level | Setup Time | Use Case |
|--------|-------------|------------|----------|
| Self-signed | ❌ Untrusted | 30 sec | Quick testing |
| mkcert | ✅ Trusted | 2 min | Local development |
| Tailscale | ✅ Real CA | 5 min | Remote access |
| LAN IP + mkcert | ✅ Trusted* | 5 min | Testing on devices |

*Requires installing CA on each device

---

## Recommended Setup (Complete)

```bash
# 1. Install mkcert
sudo pacman -S mkcert nss  # Arch
# or: brew install mkcert  # macOS

# 2. Create local CA
mkcert -install

# 3. Generate certificates
cd /path/to/faster-chat
mkdir -p certs
mkcert -cert-file certs/cert.pem -key-file certs/key.pem \
  chat.local localhost 127.0.0.1 ::1

# 4. Add to hosts
echo "127.0.0.1 chat.local" | sudo tee -a /etc/hosts

# 5. Update docker-compose.caddy.yml to mount certs/

# 6. Update Caddyfile with TLS paths

# 7. Restart
docker compose -f docker-compose.yml -f docker-compose.caddy.yml up -d

# 8. Access
open https://chat.local
```

You'll have **fully trusted HTTPS** for local development! 🔒✨
