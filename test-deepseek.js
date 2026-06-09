const https = require('https');

const data = JSON.stringify({
  model: "deepseek-chat",
  messages: [{ role: "user", content: "Hello" }]
});

const options = {
  hostname: 'api.deepseek.com',
  path: '/chat/completions',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer sk-fe258e13a9774261a0afbd4caf83c502'
  }
};

const req = https.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => console.log('Response:', res.statusCode, body));
});

req.on('error', (e) => console.error(e));
req.write(data);
req.end();
