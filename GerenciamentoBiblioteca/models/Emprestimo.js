const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Emprestimo = sequelize.define('Emprestimo', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    dataEmprestimo: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },

    dataDevolucaoPrevista: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },

    dataDevolucaoReal: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },

    status: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: 'ativo'
    }
});

module.exports = Emprestimo;
