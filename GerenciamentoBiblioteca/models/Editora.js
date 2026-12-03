const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Editora = sequelize.define('Editora', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    nome: {
        type: DataTypes.STRING(150),
        allowNull: false
    },

    cnpj: {
        type: DataTypes.STRING(18),
        allowNull: true,
        unique: true
    },

    email: {
        type: DataTypes.STRING(150),
        allowNull: true
    },

    telefone: {
        type: DataTypes.STRING(20),
        allowNull: true
    }
});

module.exports = Editora;
