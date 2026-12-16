const http = require('http');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');

const server = http.createServer((req, res) => {
  const filePath = path.join(__dirname, 'index.html');
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('Boundless Black 2 Server Awake! Players: ' + players.length);
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(content);
  });
});

const wss = new WebSocket.Server({ server });
let players = [];

wss.on('connection', (ws) => {
  if (players.length >= 2) {
    ws.close(1000, 'Room full');
    return;
  }

  players.push(ws);

  ws.on('message', (data) => {
    players.forEach((friend) => {
      if (friend !== ws && friend.readyState === WebSocket.OPEN) {
        friend.send(data.toString());
      }
    });
  });

  ws.on('close', () => {
    players = players.filter((p) => p !== ws);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log('Server running on port ' + PORT);
});
