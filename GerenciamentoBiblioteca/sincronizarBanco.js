const sequelize = require('./config/database');
require('./models');

async function sincronizarBanco() {
    try {
        await sequelize.authenticate();

        console.log('Conexão estabelecida.');

        await sequelize.sync();

        console.log('Tabelas criadas com sucesso no Supabase!');

    } catch (error) {
        console.error('Erro ao sincronizar:', error);
    } finally {
        await sequelize.close();
    }
}

sincronizarBanco();
