const http = require('http');
http.get('http://localhost:3000/api/voice-assistant', (res) => {
  console.log(res.statusCode);
});
