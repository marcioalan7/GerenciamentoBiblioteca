const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Livro = sequelize.define('Livro', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    titulo: {
        type: DataTypes.STRING(150),
        allowNull: false
    },

    isbn: {
        type: DataTypes.STRING(20),
        allowNull: true,
        unique: true
    },

    anoPublicacao: {
        type: DataTypes.INTEGER,
        allowNull: true
    },

    quantidade: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    },

    descricao: {
        type: DataTypes.TEXT,
        allowNull: true
    }
});

module.exports = Livro;
