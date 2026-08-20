const { default: app } = require('./dist/server.cjs');
const http = require('http');
http.createServer(app).listen(3001, () => {
  console.log('Listening on 3001');
});
