const http = require('http');
const WebSocket = require('ws');

// 1. Create a basic web page so Render stays healthy and wakes up in Safari
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Boundless Black 2 Server is Awake and Ready! Active players: ' + players.length);
});

// 2. Attach the live multiplayer WebSocket server
const wss = new WebSocket.Server({ server });
let players = [];

wss.on('connection', (ws) => {
  // Block anyone after you and your 1 friend join
  if (players.length >= 2) {
    ws.close(1000, 'Room full (2 players max)');
    return;
  }

  players.push(ws);
  console.log('Player joined! Total:', players.length);

  // Pass your Map ID, X, Y, and Direction straight to your friend
  ws.on('message', (data) => {
    players.forEach((friend) => {
      if (friend !== ws && friend.readyState === WebSocket.OPEN) {
        friend.send(data.toString());
      }
    });
  });

  // Remove player when they close the app
  ws.on('close', () => {
    players = players.filter((p) => p !== ws);
    console.log('Player left. Total:', players.length);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log('Server running on port ' + PORT);
});
