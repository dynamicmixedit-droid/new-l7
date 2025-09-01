const express = require('express');
const WebSocket = require('ws');
const fs = require('fs');

var rps = 0;
setInterval(() => rps = 0, 1000);

class Dstat {
    constructor(options) {
        this.options = options;
        this.express = express;
        this.app = this.express();
        this.wss = new WebSocket.Server(options.websocket);
        this.js = fs.readFileSync('html/js/index.js', 'utf-8').replace(/{port}/gi, options.websocket.port);
    }
    start() {
        this.startSite();
        this.startDstat();
    }
    startSite() {

        this.app.use((req, res, next) => {
            rps++;
            console.log(`Request received: ${req.method} ${req.url} - Total RPS: ${rps}`);
            console.log(`Headers:`, {
                'x-forwarded-proto': req.headers['x-forwarded-proto'],
                'cf-connecting-ip': req.headers['cf-connecting-ip'],
                'user-agent': req.headers['user-agent']
            });
            next();
        });

        // Handle Cloudflare HTTPS redirects
        if (this.options.cloudflare && this.options.cloudflare.https_redirect) {
            this.app.use((req, res, next) => {
                // Check if request came through Cloudflare (has CF-Connecting-IP header)
                if (req.headers['cf-connecting-ip']) {
                    // Force HTTPS redirect for Cloudflare
                    if (req.headers['x-forwarded-proto'] !== 'https') {
                        return res.redirect(301, 'https://' + req.get('host') + req.url);
                    }
                }
                next();
            });
        }

        this.app.get('/js/index.js', (req, res) => res.end(this.js));

        // Serve the root index.html file
        this.app.get('/', (req, res) => {
            res.sendFile(__dirname + '/index.html');
        });

        this.app.use(this.express.static('html'));

        this.app.listen(this.options.site.port, () => {
            console.log('Started L7 Dstat on port %s', this.options.site.port);
            if (this.options.cloudflare && this.options.cloudflare.enabled) {
                console.log('Cloudflare integration enabled - HTTPS requests will be counted');
            }
        });
    }
    startDstat() {
        this.wss.on('connection', function connection(ws) {
            console.log('WebSocket client connected');
            
            let int = setInterval(() => {
                console.log(`Sending RPS data: ${rps}`);
                send({ requests: rps });
            }, 1000);

            function send(json) {
                if (ws.readyState === WebSocket.OPEN) {
                    ws.send(JSON.stringify(json));
                } else if (int) {
                    console.log('WebSocket closed, clearing interval');
                    clearInterval(int);
                }
            }
            
            ws.on('close', () => {
                console.log('WebSocket client disconnected');
                clearInterval(int);
            });
        });
    }
}

module.exports = Dstat;
