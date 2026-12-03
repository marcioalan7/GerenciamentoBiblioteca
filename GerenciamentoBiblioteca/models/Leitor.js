const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Leitor = sequelize.define('Leitor', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    nome: {
        type: DataTypes.STRING(150),
        allowNull: false
    },

    email: {
        type: DataTypes.STRING(150),
        allowNull: true,
        unique: true
    },

    telefone: {
        type: DataTypes.STRING(20),
        allowNull: true
    },

    documento: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true
    },

    endereco: {
        type: DataTypes.STRING(200),
        allowNull: true
    }
});

module.exports = Leitor;
