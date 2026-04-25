const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;
const DATA_FILE = path.join(__dirname, 'counter-data.json');

if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify({}));

app.get('/counter/:bookId', (req, res) => {
  const data = JSON.parse(fs.readFileSync(DATA_FILE));
  res.json({ bookId: req.params.bookId, count: data[req.params.bookId] || 0 });
});

app.post('/counter/:bookId/incr', (req, res) => {
  const data = JSON.parse(fs.readFileSync(DATA_FILE));
  data[req.params.bookId] = (data[req.params.bookId] || 0) + 1;
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
  res.json({ bookId: req.params.bookId, count: data[req.params.bookId] });
});

app.listen(PORT, () => console.log(`Counter service on ${PORT}`));