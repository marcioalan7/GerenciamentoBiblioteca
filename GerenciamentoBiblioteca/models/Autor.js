const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Autor = sequelize.define('Autor', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    nome: {
        type: DataTypes.STRING(150),
        allowNull: false
    },

    nacionalidade: {
        type: DataTypes.STRING(80),
        allowNull: true
    },

    dataNascimento: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },

    biografia: {
        type: DataTypes.TEXT,
        allowNull: true
    }
});

module.exports = Autor;
