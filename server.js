const express = require('express');
const cors = require('cors');
const ping = require('ping');
const axios = require('axios');
const net = require('net');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Serve static files from the React app
app.use(express.static(path.join(__dirname, 'client/dist')));

// 1. Get Public IP
app.get('/api/public-ip', async (req, res) => {
    try {
        const response = await axios.get('https://api.ipify.org?format=json');
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch public IP' });
    }
});

// 2. Ping IPv4
app.post('/api/ping', async (req, res) => {
    const { host } = req.body;
    if (!host) return res.status(400).json({ error: 'Host is required' });

    try {
        // Ping twice as requested
        const results = [];
        for (let i = 0; i < 2; i++) {
            const res = await ping.promise.probe(host, {
                timeout: 2,
            });
            results.push(res);
        }

        const isAlive = results.some(r => r.alive);
        const avgTime = results.reduce((acc, r) => acc + (parseFloat(r.time) || 0), 0) / results.length;

        res.json({
            host,
            alive: isAlive,
            time: avgTime.toFixed(2),
            details: results
        });
    } catch (error) {
        res.status(500).json({ error: 'Ping failed', details: error.message });
    }
});

// 3. Port Check (Multi-port support)
app.post('/api/port-check', async (req, res) => {
    const { host, ports } = req.body; // ports can be an array
    if (!host || !ports || !Array.isArray(ports)) {
        return res.status(400).json({ error: 'Host and an array of ports are required' });
    }

    const checkPort = (port) => {
        return new Promise((resolve) => {
            const socket = new net.Socket();
            let status = 'closed';

            socket.setTimeout(2000);

            socket.on('connect', () => {
                status = 'open';
                socket.destroy();
            });

            socket.on('timeout', () => {
                status = 'timeout';
                socket.destroy();
            });

            socket.on('error', () => {
                status = 'closed';
            });

            socket.on('close', () => {
                resolve({ port, status });
            });

            socket.connect(port, host);
        });
    };

    try {
        const results = await Promise.all(ports.map(p => checkPort(p)));
        res.json({ host, results });
    } catch (error) {
        res.status(500).json({ error: 'Port check failed', details: error.message });
    }
});

// 4. Speed Test (Download only for simplicity and reliability)
app.get('/api/speed-test', async (req, res) => {
    const testUrl = 'https://speed.cloudflare.com/__down?bytes=10000000'; // 10MB
    const startTime = Date.now();

    try {
        const response = await axios({
            url: testUrl,
            method: 'GET',
            responseType: 'stream'
        });

        let totalBytes = 0;
        response.data.on('data', (chunk) => {
            totalBytes += chunk.length;
        });

        response.data.on('end', () => {
            const endTime = Date.now();
            const durationInSeconds = (endTime - startTime) / 1000;
            const bitsLoaded = totalBytes * 8;
            const speedBps = bitsLoaded / durationInSeconds;
            const speedMbps = (speedBps / (1024 * 1024)).toFixed(2);

            res.json({
                speedMbps,
                duration: durationInSeconds.toFixed(2),
                bytes: totalBytes
            });
        });
    } catch (error) {
        res.status(500).json({ error: 'Speed test failed', details: error.message });
    }
});

// 5. Upload Speed Test
app.post('/api/speed-test-upload', (req, res) => {
    const startTime = Date.now();
    let totalBytes = 0;

    req.on('data', (chunk) => {
        totalBytes += chunk.length;
    });

    req.on('end', () => {
        const endTime = Date.now();
        const durationInSeconds = (endTime - startTime) / 1000;
        const bitsLoaded = totalBytes * 8;
        const speedBps = bitsLoaded / durationInSeconds;
        const speedMbps = (speedBps / (1024 * 1024)).toFixed(2);

        res.json({
            speedMbps,
            duration: durationInSeconds.toFixed(2),
            bytes: totalBytes
        });
    });

    req.on('error', (err) => {
        res.status(500).json({ error: 'Upload failed', details: err.message });
    });
});

// The "catchall" handler: for any request that doesn't
// match one above, send back React's index.html file.
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'client/dist/index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Access the app at http://localhost:${PORT}`);
});
