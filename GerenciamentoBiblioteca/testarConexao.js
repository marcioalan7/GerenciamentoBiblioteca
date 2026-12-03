const sequelize = require('./config/database');

async function testarConexao() {
    try {
        await sequelize.authenticate();

        console.log('Conexão com o Supabase realizada com sucesso!');
    } catch (error) {
        console.log('Erro ao conectar ao banco:', error.message);
    } finally {
        await sequelize.close();
    }
}

testarConexao();
