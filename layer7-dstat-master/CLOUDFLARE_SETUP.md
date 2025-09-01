# Cloudflare + GitHub Pages Setup

This application is now configured to work with Cloudflare and GitHub Pages for HTTPS support.

## How It Works

1. **Cloudflare handles HTTPS termination** - No SSL certificates needed on your server
2. **GitHub Pages serves your static files** over HTTPS
3. **Your Node.js server** runs on HTTP (port 80) and counts all requests
4. **Cloudflare proxies HTTPS requests** to your HTTP server, so HTTPS requests are counted

## Configuration

The application is configured with:
- `cloudflare.enabled: true` - Enables Cloudflare integration
- `cloudflare.https_redirect: true` - Forces HTTPS redirects for Cloudflare traffic

## Request Counting

✅ **HTTP requests** (direct to your server) - Counted  
✅ **HTTPS requests** (through Cloudflare) - Counted  
✅ **All traffic** is counted regardless of protocol

## WebSocket Support

- **HTTP pages** use `ws://` WebSocket connections
- **HTTPS pages** (served by Cloudflare) use `wss://` WebSocket connections
- The frontend automatically detects the protocol and uses the appropriate WebSocket type

## Deployment

1. Deploy your Node.js server to your hosting provider
2. Point your domain to Cloudflare
3. Configure Cloudflare to proxy traffic to your server
4. Enable "Always Use HTTPS" in Cloudflare settings

## Benefits

- ✅ No SSL certificate management needed
- ✅ Free HTTPS through Cloudflare
- ✅ All requests counted (HTTP + HTTPS)
- ✅ Automatic protocol detection
- ✅ Works with GitHub Pages
