require('dotenv').config();

const bcrypt = require('bcrypt');
const sequelize = require('./config/database');
const { Usuario, Perfil } = require('./models');

async function criarAdmin() {
    try {
        const email = process.env.ADMIN_EMAIL;
        const senha = process.env.ADMIN_PASSWORD;

        if (!email || !senha) {
            throw new Error('Configure ADMIN_EMAIL e ADMIN_PASSWORD no .env');
        }

        await sequelize.authenticate();

        const existente = await Usuario.findOne({
            where: { email }
        });

        if (existente) {
            console.log('Este administrador já existe.');
            return;
        }

        const senhaCriptografada = await bcrypt.hash(senha, 12);

        const usuario = await Usuario.create({
            nome: 'Administrador',
            email,
            senha: senhaCriptografada,
            ativo: true
        });

        await Perfil.create({
            nome: 'Administrador',
            descricao: 'Administrador do sistema',
            nivelAcesso: 'admin',
            usuarioId: usuario.id
        });

        console.log('Administrador criado com sucesso!');

    } catch (error) {
        console.error('Erro ao criar administrador:', error);
    } finally {
        await sequelize.close();
    }
}

criarAdmin();
