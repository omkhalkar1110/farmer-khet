const express = require('express');
const app = express();
app.use((req, res, next) => {
  console.log("URL:", req.url);
  next();
});
app.listen(3001, () => console.log('listening'));
