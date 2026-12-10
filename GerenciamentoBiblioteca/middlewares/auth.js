function verificarAutenticacao(req, res, next) {
    if (req.session && req.session.usuario) {
        return next();
    }

    if (req.path.startsWith('/api/')) {
        return res.status(401).json({
            erro: 'Não autenticado. Faça login para continuar.'
        });
    }

    return res.redirect('/login');
}

function verificarAdmin(req, res, next) {
    if (
        req.session &&
        req.session.usuario &&
        req.session.usuario.nivelAcesso === 'admin'
    ) {
        return next();
    }

    return res.status(403).send('Acesso negado. Apenas administradores podem realizar esta ação.');
}

module.exports = {
    verificarAutenticacao,
    verificarAdmin
};
