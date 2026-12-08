require('dotenv').config();
const express = require('express');
const { engine } = require('express-handlebars');
const sequelize = require('./config/database');
const {
    Livro,
    Autor,
    Editora,
    Categoria,
    Leitor,
    Emprestimo,
    Reserva,
    Usuario,
    Perfil
} = require('./models');

const session = require('express-session');
const bcrypt = require('bcrypt');

const {
    verificarAutenticacao,
    verificarAdmin
} = require('./middlewares/auth');

const app = express();
const methodOverride = require('method-override');

app.use(methodOverride('_method'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        maxAge: 1000 * 60 * 60 * 2
    }
}));

app.use((req, res, next) => {
    res.locals.usuario = req.session.usuario || null;

    res.locals.ehAdmin =
        req.session.usuario?.nivelAcesso === 'admin';

    next();
});

app.engine('handlebars', engine({
    defaultLayout: 'main',
    layoutsDir: './views/layouts',
    partialsDir: './views/partials'
}));

app.set('view engine', 'handlebars');
app.set('views', './views');

app.use(express.static('public'));

// Tela de login
app.get('/login', (req, res) => {
    if (req.session.usuario) {
        return res.redirect('/');
    }

    res.render('login', {
        erro: null,
        layout: false
    });
});

// Processar login
app.post('/login', async (req, res) => {
    try {
        const { email, senha } = req.body;

        const usuario = await Usuario.findOne({
            where: {
                email: email,
                ativo: true
            },
            include: [
                {
                    model: Perfil,
                    as: 'perfil'
                }
            ]
        });

        if (!usuario) {
            return res.status(401).render('login', {
                erro: 'E-mail ou senha incorretos.',
                layout: false
            });
        }

        const senhaCorreta = await bcrypt.compare(
            senha,
            usuario.senha
        );

        if (!senhaCorreta) {
            return res.status(401).render('login', {
                erro: 'E-mail ou senha incorretos.',
                layout: false
            });
        }

        req.session.usuario = {
            id: usuario.id,
            nome: usuario.nome,
            email: usuario.email,
            nivelAcesso: usuario.perfil
                ? usuario.perfil.nivelAcesso
                : 'comum'
        };

        req.session.save((erro) => {
            if (erro) {
                console.error(erro);
                return res.status(500).send('Erro ao iniciar sessão.');
            }

            res.redirect('/');
        });

    } catch (error) {
        console.error('Erro no login:', error);

        res.status(500).render('login', {
            erro: 'Erro interno ao realizar login.',
            layout: false
        });
    }
});

// Logout
app.post('/logout', (req, res) => {
    req.session.destroy((erro) => {
        if (erro) {
            console.error(erro);
            return res.status(500).send('Erro ao encerrar sessão.');
        }

        res.clearCookie('connect.sid');
        res.redirect('/login');
    });
});

// Proteger as rotas do sistema
app.use(verificarAutenticacao);

// ROTA PRINCIPAL
app.get('/', (req, res) => {
    res.render('index');
});

// ROTA PARA LISTAR LIVROS
app.get('/livros', async (req, res) => {
    try {
        const livrosBanco = await Livro.findAll({
            include: [
                { model: Autor, as: 'autores' },
                { model: Editora, as: 'editora' },
                { model: Categoria, as: 'categoria' }
            ]
        });

        const livros = livrosBanco.map(livro => 
            livro.toJSON())

        res.render('livros/index', { livros });

    } catch (error) {
        console.error('Erro ao listar livros:', error);
        res.status(500).send('Erro ao carregar livros.');
    }
});

// API PARA LISTAR LIVROS
app.get('/api/livros', async (req, res) => {
    try {
        const livros = await Livro.findAll({
            include: [
                { model: Autor, as: 'autores' },
                { model: Editora, as: 'editora' },
                { model: Categoria, as: 'categoria' }
            ]
        });

        res.json(livros);

    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: 'Erro ao listar livros.' });
    }
});


// ABRIR FORMULÁRIO DE CADASTRO
app.get('/livros/cadastrar', (req, res) => {
    res.render('livros/cadastrar');
});

// CADASTRAR LIVRO NO BANCO
app.post('/livros/cadastrar',verificarAdmin, async (req, res) => {
    try {
        await Livro.create({
            titulo: req.body.titulo,
            isbn: req.body.isbn || null,
            anoPublicacao: req.body.anoPublicacao || null,
            quantidade: req.body.quantidade,
            descricao: req.body.descricao
        });

        res.redirect('/livros');

    } catch (error) {
        console.error('Erro ao cadastrar livro:', error);

        let mensagem = 'Não foi possível cadastrar o livro.';

        if (error.name === 'SequelizeUniqueConstraintError') {
            mensagem = 'Este ISBN já está cadastrado.';
        }

        res.status(400).render('livros/cadastrar', {
            erro: mensagem
        });
    }
});

// Editar livro
app.get('/livros/:id/editar',verificarAdmin, async (req, res) => {
    try {
        const livroEncontrado = await Livro.findByPk(req.params.id, {
            include: [
                { model: Autor, as: 'autores' }
            ]
        });

        if (!livroEncontrado) {
            return res.status(404).send('Livro não encontrado.');
        }

        const livro = livroEncontrado.toJSON();

        const editorasBanco = await Editora.findAll();
        const categoriasBanco = await Categoria.findAll();
        const autoresBanco = await Autor.findAll();

        const editoras = editorasBanco.map(editora => ({
            ...editora.toJSON(),
            selecionado: editora.id === livro.editoraId
        }));

        const categorias = categoriasBanco.map(categoria => ({
            ...categoria.toJSON(),
            selecionado: categoria.id === livro.categoriaId
        }));

        const idsAutores = livro.autores.map(autor => autor.id);

        const autores = autoresBanco.map(autor => ({
            ...autor.toJSON(),
            selecionado: idsAutores.includes(autor.id)
        }));

        res.render('livros/editar', {
            livro,
            editoras,
            categorias,
            autores
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Erro ao abrir edição do livro.');
    }
});

// Editar livro
app.post('/livros/:id/editar',verificarAdmin, async (req, res) => {
    try {
        const livro = await Livro.findByPk(req.params.id);

        if (!livro) {
            return res.status(404).send('Livro não encontrado.');
        }

        await livro.update({
            titulo: req.body.titulo,
            isbn: req.body.isbn || null,
            anoPublicacao: req.body.anoPublicacao || null,
            quantidade: req.body.quantidade,
            descricao: req.body.descricao,
            editoraId: req.body.editoraId || null,
            categoriaId: req.body.categoriaId || null
        });

        let autoresIds = req.body.autoresIds || [];

        if (!Array.isArray(autoresIds)) {
            autoresIds = [autoresIds];
        }

        await livro.setAutores(autoresIds);

        res.redirect('/livros');

    } catch (error) {
        console.error(error);
        res.status(400).send('Erro ao atualizar livro. Verifique os dados e o ISBN.');
    }
});


// Excluir livro
app.delete('/livros/:id/excluir',verificarAdmin, async (req, res) => {
    try {
        const livro = await Livro.findByPk(req.params.id);

        if (!livro) {
            return res.status(404).send('Livro não encontrado.');
        }

        await livro.destroy();

        res.redirect('/livros');

    } catch (error) {
        console.error(error);
        res.status(400).send(
            'Não foi possível excluir o livro. Verifique se existem empréstimos ou reservas vinculados.'
        );
    }
});


// Abrir tela de cadastro de editora
app.get('/editoras/cadastrar',verificarAdmin, async (req, res) => {
    res.render('editoras/cadastrar');
});

    // Cadastrar editora
app.post('/editoras/cadastrar',verificarAdmin, async (req, res) => {
    try {
        await Editora.create({
            nome: req.body.nome
        });

        res.redirect('/editoras');
    } catch (error) {
        console.error('Erro ao cadastrar editora:', error);
        res.status(500).send('Erro ao cadastrar editora.');
    }
});

    // Listar editoras
app.get('/editoras', async (req, res) => {
    try {
        const editoras = await Editora.findAll();

        res.render('editoras/index', {
            editoras: editoras.map(editora => editora.toJSON())
        });
    } catch (error) {
        console.error('Erro ao listar editoras:', error);
        res.status(500).send('Erro ao carregar editoras.');
    }
});


// Editar editora
app.get('/editoras/:id/editar',verificarAdmin, async (req, res) => {
    try {
        const editoraEncontrada = await Editora.findByPk(req.params.id);

        if (!editoraEncontrada) {
            return res.status(404).send('Editora não encontrada.');
        }

        const editora = editoraEncontrada.toJSON();

        res.render('editoras/editar', { editora });

    } catch (error) {
        console.error(error);
        res.status(500).send('Erro ao abrir edição da editora.');
    }
});


// Editar editora
app.post('/editoras/:id/editar',verificarAdmin, async (req, res) => {
    try {
        const editora = await Editora.findByPk(req.params.id);

        if (!editora) {
            return res.status(404).send('Editora não encontrada.');
        }

        await editora.update({
            nome: req.body.nome,
            cnpj: req.body.cnpj || null,
            email: req.body.email || null,
            telefone: req.body.telefone || null
        });

        res.redirect('/editoras');

    } catch (error) {
        console.error(error);
        res.status(400).send('Erro ao atualizar editora. Verifique se o CNPJ já existe.');
    }
});


// Excluir editora
app.delete('/editoras/:id/excluir',verificarAdmin, async (req, res) => {
    try {
        const editora = await Editora.findByPk(req.params.id);

        if (!editora) {
            return res.status(404).send('Editora não encontrada.');
        }

        await editora.destroy();

        res.redirect('/editoras');

    } catch (error) {
        console.error(error);
        res.status(400).send(
            'Não foi possível excluir a editora. Verifique se existem livros vinculados.'
        );
    }
});

// Listar Autores
app.get('/autores', async (req, res) => {
    const autores = await Autor.findAll();
    res.render('autores/index', { autores: autores.map(a => a.toJSON()) });
});

// Abrir tela de cadastro autor
app.get('/autores/cadastrar',verificarAdmin, async (req, res) => {
    res.render('autores/cadastrar');
});

// Cadastrar autor
app.post('/autores/cadastrar',verificarAdmin, async (req, res) => {
    try {
        await Autor.create(req.body);
        res.redirect('/autores');
    } catch (error) {
        console.error(error);
        res.status(400).send('Erro ao cadastrar autor.');
    }
});


// Editar autor
app.get('/autores/:id/editar',verificarAdmin, async (req, res) => {
    try {
        const autorEncontrado = await Autor.findByPk(req.params.id);

        if (!autorEncontrado) {
            return res.status(404).send('Autor não encontrado.');
        }

        const autor = autorEncontrado.toJSON();

        res.render('autores/editar', { autor });

    } catch (error) {
        console.error(error);
        res.status(500).send('Erro ao abrir edição do autor.');
    }
});


// Editar autor
app.post('/autores/:id/editar',verificarAdmin, async (req, res) => {
    try {
        const autor = await Autor.findByPk(req.params.id);

        if (!autor) {
            return res.status(404).send('Autor não encontrado.');
        }

        await autor.update({
            nome: req.body.nome,
            nacionalidade: req.body.nacionalidade,
            dataNascimento: req.body.dataNascimento || null,
            biografia: req.body.biografia
        });

        res.redirect('/autores');

    } catch (error) {
        console.error(error);
        res.status(400).send('Erro ao atualizar autor.');
    }
});


// Excluir autor
app.delete('/autores/:id/excluir',verificarAdmin, async (req, res) => {
    try {
        const autor = await Autor.findByPk(req.params.id);

        if (!autor) {
            return res.status(404).send('Autor não encontrado.');
        }

        await autor.destroy();

        res.redirect('/autores');

    } catch (error) {
        console.error(error);
        res.status(400).send('Não foi possível excluir o autor.');
    }
});


// Listar categorias
app.get('/categorias', async (req, res) => {
    const categorias = await Categoria.findAll();
    res.render('categorias/index', { categorias: categorias.map(c => c.toJSON()) });
});

// Abrir tela de cadastrar categoria
app.get('/categorias/cadastrar',verificarAdmin, async (req, res) => {
    res.render('categorias/cadastrar');
});

// Cadastrar categoria
app.post('/categorias/cadastrar',verificarAdmin, async (req, res) => {
    try {
        await Categoria.create(req.body);
        res.redirect('/categorias');
    } catch (error) {
        console.error(error);
        res.status(400).send('Erro ao cadastrar categoria.');
    }
});


// Editar Categoria
app.get('/categorias/:id/editar',verificarAdmin, async (req, res) => {
    try {
        const categoriaEncontrada = await Categoria.findByPk(req.params.id);

        if (!categoriaEncontrada) {
            return res.status(404).send('Categoria não encontrada.');
        }

        const categoria = categoriaEncontrada.toJSON();

        res.render('categorias/editar', { categoria });

    } catch (error) {
        console.error(error);
        res.status(500).send('Erro ao abrir edição da categoria.');
    }
});


// Editar categoria
app.post('/categorias/:id/editar',verificarAdmin, async (req, res) => {
    try {
        const categoria = await Categoria.findByPk(req.params.id);

        if (!categoria) {
            return res.status(404).send('Categoria não encontrada.');
        }

        await categoria.update({
            nome: req.body.nome,
            descricao: req.body.descricao
        });

        res.redirect('/categorias');

    } catch (error) {
        console.error(error);
        res.status(400).send('Erro ao atualizar categoria. Verifique se o nome já existe.');
    }
});


// Excluir categoria
app.delete('/categorias/:id/excluir',verificarAdmin, async (req, res) => {
    try {
        const categoria = await Categoria.findByPk(req.params.id);

        if (!categoria) {
            return res.status(404).send('Categoria não encontrada.');
        }

        await categoria.destroy();

        res.redirect('/categorias');

    } catch (error) {
        console.error(error);
        res.status(400).send(
            'Não foi possível excluir a categoria. Verifique se existem livros vinculados.'
        );
    }
});

// Listar leitores
app.get('/leitores', async (req, res) => {
    const leitores = await Leitor.findAll();
    res.render('leitores/index', { leitores: leitores.map(l => l.toJSON()) });
});

// Abrir tela de cadastro de leitor
app.get('/leitores/cadastrar',verificarAdmin, async (req, res) => {
    res.render('leitores/cadastrar');
});

// Cadastrar leitor
app.post('/leitores/cadastrar',verificarAdmin, async (req, res) => {
    try {
        await Leitor.create(req.body);
        res.redirect('/leitores');
    } catch (error) {
        console.error(error);
        res.status(400).send('Erro ao cadastrar leitor. Verifique documento e e-mail.');
    }
});


// Editar leitor
app.get('/leitores/:id/editar',verificarAdmin, async (req, res) => {
    try {
        const leitorEncontrado = await Leitor.findByPk(req.params.id);

        if (!leitorEncontrado) {
            return res.status(404).send('Leitor não encontrado.');
        }

        const leitor = leitorEncontrado.toJSON();

        res.render('leitores/editar', { leitor });

    } catch (error) {
        console.error(error);
        res.status(500).send('Erro ao abrir edição do leitor.');
    }
});


// Editar leitor
app.post('/leitores/:id/editar',verificarAdmin, async (req, res) => {
    try {
        const leitor = await Leitor.findByPk(req.params.id);

        if (!leitor) {
            return res.status(404).send('Leitor não encontrado.');
        }

        await leitor.update({
            nome: req.body.nome,
            email: req.body.email || null,
            telefone: req.body.telefone || null,
            documento: req.body.documento,
            endereco: req.body.endereco || null
        });

        res.redirect('/leitores');

    } catch (error) {
        console.error(error);
        res.status(400).send(
            'Erro ao atualizar leitor. Verifique se o documento ou e-mail já está cadastrado.'
        );
    }
});


// Excluir leitor
app.delete('/leitores/:id/excluir',verificarAdmin, async (req, res) => {
    try {
        const leitor = await Leitor.findByPk(req.params.id);

        if (!leitor) {
            return res.status(404).send('Leitor não encontrado.');
        }

        await leitor.destroy();

        res.redirect('/leitores');

    } catch (error) {
        console.error(error);
        res.status(400).send(
            'Não foi possível excluir o leitor. Verifique se existem empréstimos ou reservas vinculados.'
        );
    }
});

// Listar empréstimos
app.get('/emprestimos', async (req, res) => {
    try {
        const emprestimos = await Emprestimo.findAll({
            include: [
                { model: Leitor, as: 'leitor' },
                { model: Livro, as: 'livro' }
            ]
        });

        res.render('emprestimos/index', {
            emprestimos: emprestimos.map(e => e.toJSON())
        });

    } catch (error) {
        console.error('Erro ao listar empréstimos:', error);
        res.status(500).send('Erro ao listar empréstimos.');
    }
});

// Abrir tela de cadastro de emprestimo
app.get('/emprestimos/cadastrar',verificarAdmin, async (req, res) => {
    const leitores = await Leitor.findAll();
    const livros = await Livro.findAll();

    res.render('emprestimos/cadastrar', {
        leitores: leitores.map(l => l.toJSON()),
        livros: livros.map(l => l.toJSON())
    });
});

// Cadastrar emprestimo
app.post('/emprestimos/cadastrar',verificarAdmin, async (req, res) => {
    try {
        await Emprestimo.create({
            dataEmprestimo: req.body.dataEmprestimo,
            dataDevolucaoPrevista: req.body.dataDevolucaoPrevista,
            leitorId: req.body.leitorId,
            livroId: req.body.livroId
        });

        res.redirect('/emprestimos');
    } catch (error) {
        console.error(error);
        res.status(400).send('Erro ao registrar empréstimo.');
    }
});

// Editar empréstimo
app.get('/emprestimos/:id/editar',verificarAdmin, async (req, res) => {
    try {
        const emprestimo = await Emprestimo.findByPk(req.params.id);

        if (!emprestimo) {
            return res.status(404).send('Empréstimo não encontrado.');
        }

        const leitoresBanco = await Leitor.findAll();
        const livrosBanco = await Livro.findAll();

        const leitores = leitoresBanco.map(leitor => ({
            ...leitor.toJSON(),
            selecionado: leitor.id === emprestimo.leitorId
        }));

        const livros = livrosBanco.map(livro => ({
            ...livro.toJSON(),
            selecionado: livro.id === emprestimo.livroId
        }));

        const dadosEmprestimo = emprestimo.toJSON();

        dadosEmprestimo.statusAtivo = emprestimo.status === 'ativo';
        dadosEmprestimo.statusDevolvido = emprestimo.status === 'devolvido';
        dadosEmprestimo.statusAtrasado = emprestimo.status === 'atrasado';

        res.render('emprestimos/editar', {
            emprestimo: dadosEmprestimo,
            leitores,
            livros
        });

    } catch (error) {
        console.error(error);
        res.status(500).send('Erro ao abrir edição.');
    }
});

//  Editar empréstimo
app.post('/emprestimos/:id/editar',verificarAdmin, async (req, res) => {
    try {
        const emprestimo = await Emprestimo.findByPk(req.params.id);

        if (!emprestimo) {
            return res.status(404).send('Empréstimo não encontrado.');
        }

        await emprestimo.update({
            leitorId: req.body.leitorId,
            livroId: req.body.livroId,
            dataEmprestimo: req.body.dataEmprestimo,
            dataDevolucaoPrevista: req.body.dataDevolucaoPrevista,
            status: req.body.status
        });

        res.redirect('/emprestimos');

    } catch (error) {
        console.error(error);
        res.status(400).send('Erro ao atualizar empréstimo.');
    }
});

// Excluir emprestimo
app.delete('/emprestimos/:id/excluir',verificarAdmin, async (req, res) => {
    try {
        const emprestimo = await Emprestimo.findByPk(req.params.id);

        if (!emprestimo) {
            return res.status(404).send('Empréstimo não encontrado.');
        }

        await emprestimo.destroy();

        res.redirect('/emprestimos');

    } catch (error) {
        console.error(error);
        res.status(500).send('Erro ao excluir empréstimo.');
    }
});

// Listar reservas
app.get('/reservas', async (req, res) => {
    try {
        const reservas = await Reserva.findAll({
            include: [
                { model: Leitor, as: 'leitor' },
                { model: Livro, as: 'livro' }
            ]
        });

        res.render('reservas/index', {
            reservas: reservas.map(r => r.toJSON())
        });

    } catch (error) {
        console.error('Erro ao listar reservas:', error);
        res.status(500).send('Erro ao listar reservas.');
    }
});

// Abrir tela de cadastro de reservas
app.get('/reservas/cadastrar',verificarAdmin, async (req, res) => {
    const leitores = await Leitor.findAll();
    const livros = await Livro.findAll();

    res.render('reservas/cadastrar', {
        leitores: leitores.map(l => l.toJSON()),
        livros: livros.map(l => l.toJSON())
    });
});

// Cadastrar reserva
app.post('/reservas/cadastrar',verificarAdmin, async (req, res) => {
    try {
        await Reserva.create({
            dataExpiracao: req.body.dataExpiracao || null,
            leitorId: req.body.leitorId,
            livroId: req.body.livroId
        });

        res.redirect('/reservas');
    } catch (error) {
        console.error(error);
        res.status(400).send('Erro ao registrar reserva.');
    }
});


// Editar reserva
app.get('/reservas/:id/editar',verificarAdmin, async (req, res) => {
    try {
        const reservaEncontrada = await Reserva.findByPk(req.params.id);

        if (!reservaEncontrada) {
            return res.status(404).send('Reserva não encontrada');
        }

        const reserva = reservaEncontrada.toJSON();

        const leitoresEncontrados = await Leitor.findAll();
        const livrosEncontrados = await Livro.findAll();

        const leitores = leitoresEncontrados.map(leitor => ({
            ...leitor.toJSON(),
            selecionado: leitor.id === reserva.leitorId
        }));

        const livros = livrosEncontrados.map(livro => ({
            ...livro.toJSON(),
            selecionado: livro.id === reserva.livroId
        }));

        const data = reserva.dataExpiracao;
        reserva.dataExpiracaoInput = data
            ? new Date(data).toISOString().slice(0, 10)
            : '';

        reserva.statusPendente = reserva.status === 'pendente';
        reserva.statusConfirmada = reserva.status === 'confirmada';
        reserva.statusCancelada = reserva.status === 'cancelada';
        reserva.statusExpirada = reserva.status === 'expirada';

        res.render('reservas/editar', {
            reserva,
            leitores,
            livros
        });

    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao carregar reserva');
    }
});

// Editar reserva
app.post('/reservas/:id/editar',verificarAdmin, async (req, res) => {
    try {
        const reserva = await Reserva.findByPk(req.params.id);

        if (!reserva) {
            return res.status(404).send('Reserva não encontrada');
        }

        await reserva.update({
            leitorId: req.body.leitorId,
            livroId: req.body.livroId,
            dataExpiracao: req.body.dataExpiracao || null,
            status: req.body.status
        });

        res.redirect('/reservas');

    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao atualizar reserva');
    }
});

// Excluir reserva
app.delete('/reservas/:id/excluir',verificarAdmin, async (req, res) => {
    try {
        const reserva = await Reserva.findByPk(req.params.id);

        if (!reserva) {
            return res.status(404).send('Reserva não encontrada');
        }

        await reserva.destroy();

        res.redirect('/reservas');

    } catch (erro) {
        console.error(erro);
        res.status(500).send('Erro ao excluir reserva');
    }
});

module.exports = app;