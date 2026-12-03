const { Livro, Autor, Editora, Categoria } = require('../models');

class LivroController {

    // Listar todos os livros
    static async listar(req, res) {
        try {
            const livros = await Livro.findAll({
                include: [
                    { model: Autor, as: 'autores' },
                    { model: Editora, as: 'editora' },
                    { model: Categoria, as: 'categoria' }
                ]
            });

            return res.json(livros);

        } catch (error) {
            return res.status(500).json({
                erro: error.message
            });
        }
    }

    // Buscar livro por ID
    static async buscarPorId(req, res) {
        try {
            const livro = await Livro.findByPk(req.params.id, {
                include: [
                    { model: Autor, as: 'autores' },
                    { model: Editora, as: 'editora' },
                    { model: Categoria, as: 'categoria' }
                ]
            });

            if (!livro) {
                return res.status(404).json({
                    mensagem: 'Livro não encontrado.'
                });
            }

            return res.json(livro);

        } catch (error) {
            return res.status(500).json({
                erro: error.message
            });
        }
    }

    static async paginaInicial(req, res) {
    try {
        const livros = await Livro.findAll({
            include: [
                { model: Autor, as: 'autores' },
                { model: Editora, as: 'editora' },
                { model: Categoria, as: 'categoria' }
            ]
        });

        return res.render('livros/index', {
            livros: livros
        });

    } catch (error) {
        console.error('Erro ao carregar livros:', error);
        return res.status(500).send('Erro ao carregar a página de livros.');
    }
}

    // Cadastrar livro
    static async cadastrar(req, res) {
        try {
            const livro = await Livro.create(req.body);

            return res.status(201).json(livro);

        } catch (error) {
            console.error('Erro ao cadastrar livro:', error);

            return res.status(400).json({
                erro: error.message,
                tipo: error.name,
                detalhes: error.errors?.map(item => ({
                    campo: item.path,
                    mensagem: item.message
                }))
            });
        }
    }

    // Atualizar livro
    static async atualizar(req, res) {
        try {
            const livro = await Livro.findByPk(req.params.id);

            if (!livro) {
                return res.status(404).json({
                    mensagem: 'Livro não encontrado.'
                });
            }

            await livro.update(req.body);

            return res.json(livro);

        } catch (error) {
            return res.status(400).json({
                erro: error.message
            });
        }
    }

    // Excluir livro
    static async excluir(req, res) {
        try {
            const livro = await Livro.findByPk(req.params.id);

            if (!livro) {
                return res.status(404).json({
                    mensagem: 'Livro não encontrado.'
                });
            }

            await livro.destroy();

            return res.json({
                mensagem: 'Livro excluído com sucesso.'
            });

        } catch (error) {
            return res.status(500).json({
                erro: error.message
            });
        }
    }
}

module.exports = LivroController;
