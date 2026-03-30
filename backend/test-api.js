const express = require('express');
const app = express();
app.use(express.json());

app.get('/api/test', (req, res) => {
    res.json({ message: 'API работает!' });
});

app.listen(5001, () => {
    console.log('Тестовый сервер на порту 5001');
});