// Serveur local pour tester le formulaire : npm run dev  →  http://localhost:3000
const http = require('http');
const fs = require('fs');
const path = require('path');
const submit = require('./api/submit');

const PORT = process.env.PORT || 3000;

http.createServer((req, res) => {
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (o) => { res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(o)); };

  if (req.url.startsWith('/api/submit')) {
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > 1e6) req.destroy(); });
    req.on('end', () => {
      try { req.body = body ? JSON.parse(body) : {}; } catch { req.body = {}; }
      submit(req, res);
    });
    return;
  }
  if (req.url === '/' || req.url.startsWith('/index.html')) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    fs.createReadStream(path.join(__dirname, 'index.html')).pipe(res);
    return;
  }
  res.statusCode = 404;
  res.end('Introuvable');
}).listen(PORT, () => console.log('Formulaire disponible sur http://localhost:' + PORT));