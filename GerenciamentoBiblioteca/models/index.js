const Usuario = require('./Usuario');
const Perfil = require('./Perfil');
const Livro = require('./Livro');
const Autor = require('./Autor');
const Categoria = require('./Categoria');
const Editora = require('./Editora');
const Leitor = require('./Leitor');
const Emprestimo = require('./Emprestimo');
const Reserva = require('./Reserva');
const LivroAutor = require('./LivroAutor');

// 1:1 - Usuario e Perfil
Usuario.hasOne(Perfil, {
    foreignKey: 'usuarioId',
    as: 'perfil',
    onDelete: 'CASCADE'
});

Perfil.belongsTo(Usuario, {
    foreignKey: 'usuarioId',
    as: 'usuario'
});

// 1:N - Editora e Livro
Editora.hasMany(Livro, {
    foreignKey: 'editoraId',
    as: 'livros'
});

Livro.belongsTo(Editora, {
    foreignKey: 'editoraId',
    as: 'editora'
});

// 1:N - Categoria e Livro
Categoria.hasMany(Livro, {
    foreignKey: 'categoriaId',
    as: 'livros'
});

Livro.belongsTo(Categoria, {
    foreignKey: 'categoriaId',
    as: 'categoria'
});

// 1:N - Leitor e Emprestimo
Leitor.hasMany(Emprestimo, {
    foreignKey: 'leitorId',
    as: 'emprestimos'
});

Emprestimo.belongsTo(Leitor, {
    foreignKey: 'leitorId',
    as: 'leitor'
});

// 1:N - Livro e Emprestimo
Livro.hasMany(Emprestimo, {
    foreignKey: 'livroId',
    as: 'emprestimos'
});

Emprestimo.belongsTo(Livro, {
    foreignKey: 'livroId',
    as: 'livro'
});

// 1:N - Leitor e Reserva
Leitor.hasMany(Reserva, {
    foreignKey: 'leitorId',
    as: 'reservas'
});

Reserva.belongsTo(Leitor, {
    foreignKey: 'leitorId',
    as: 'leitor'
});

// 1:N - Livro e Reserva
Livro.hasMany(Reserva, {
    foreignKey: 'livroId',
    as: 'reservas'
});

Reserva.belongsTo(Livro, {
    foreignKey: 'livroId',
    as: 'livro'
});

// N:N - Livro e Autor
Livro.belongsToMany(Autor, {
    through: LivroAutor,
    foreignKey: 'livroId',
    otherKey: 'autorId',
    as: 'autores'
});

Autor.belongsToMany(Livro, {
    through: LivroAutor,
    foreignKey: 'autorId',
    otherKey: 'livroId',
    as: 'livros'
});

module.exports = {
    Usuario,
    Perfil,
    Livro,
    Autor,
    Categoria,
    Editora,
    Leitor,
    Emprestimo,
    Reserva,
    LivroAutor
};
