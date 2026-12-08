require('dotenv').config();

const bcrypt = require('bcrypt');
const sequelize = require('./config/database');
const { Usuario, Perfil } = require('./models');

async function criarUsuarioComum() {
    try {
        const email = process.env.COMMON_EMAIL;
        const senha = process.env.COMMON_PASSWORD;

        if (!email || !senha) {
            throw new Error('Configure COMMON_EMAIL e COMMON_PASSWORD no .env');
        }

        await sequelize.authenticate();

        const existente = await Usuario.findOne({
            where: { email }
        });

        if (existente) {
            console.log('Este usuário já existe.');
            return;
        }

        const senhaCriptografada = await bcrypt.hash(senha, 12);

        const usuario = await Usuario.create({
            nome: 'Usuário Comum',
            email,
            senha: senhaCriptografada,
            ativo: true
        });

        await Perfil.create({
            nome: 'Usuário Comum',
            descricao: 'Usuário com permissão apenas para consultas',
            nivelAcesso: 'comum',
            usuarioId: usuario.id
        });

        console.log('Usuário comum criado com sucesso!');

    } catch (error) {
        console.error('Erro ao criar usuário:', error);
    } finally {
        await sequelize.close();
    }
}

criarUsuarioComum();