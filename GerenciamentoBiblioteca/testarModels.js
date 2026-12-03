const sequelize = require('./config/database');
const models = require('./models');

async function testarModels() {
    try {
        await sequelize.authenticate();

        console.log('Conexão com o banco: OK');
        console.log('Models carregados:', Object.keys(models).length);

        console.log('Associações de Livro:', 
            Object.keys(models.Livro.associations)
        );

        console.log('Associações de Usuario:', 
            Object.keys(models.Usuario.associations)
        );

    } catch (error) {
        console.error('Erro:', error);
    } finally {
        await sequelize.close();
    }
}

testarModels();