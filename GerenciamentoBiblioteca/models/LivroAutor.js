const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const LivroAutor = sequelize.define('LivroAutor', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    livroId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    autorId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    indexes: [
        {
            unique: true,
            fields: ['livroId', 'autorId']
        }
    ]
});

module.exports = LivroAutor;
