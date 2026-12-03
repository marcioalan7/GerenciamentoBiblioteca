const express = require('express');
const livroRoutes = require('./routes/livroRoutes');
const LivroController = require('./controllers/LivroController');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set('view engine', 'ejs');
app.set('views', './views');

app.use(express.static('public'));

app.get('/', (req, res) => {
    res.render('index');
});

app.get('/livros', LivroController.paginaInicial);

app.use('/api/livros', livroRoutes);

module.exports = app;