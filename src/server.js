const express = require('express');
const routes = require('./routes');
const app = express();
const port = 9000;

app.use(express.json());
app.use(routes);

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
