import { useEffect, useState } from 'react';
import './App.css';

function App() {
    const [livros, setLivros] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    useEffect(() => {
        async function buscarLivros() {
            try {
                const resposta = await fetch('/api/livros', {
                    credentials: 'include'
                });

                if (!resposta.ok) {
                    throw new Error('Erro ao buscar os livros.');
                }

                const dados = await resposta.json();

                setLivros(dados);
            } catch (error) {
                setErro(error.message);
            } finally {
                setCarregando(false);
            }
        }

        buscarLivros();
    }, []);

    return (
        <div className="container mt-5">
            <header className="text-center mb-5">
                <h1>Biblioteca Digital</h1>
                <p className="text-muted">
                    Sistema de gerenciamento de biblioteca
                </p>
            </header>

            <div className="card shadow-sm">
                <div className="card-header bg-primary text-white p-3">
                    <h4 className="mb-0">Lista de Livros</h4>
                </div>

                <div className="card-body">

                    {carregando && (
                        <p className="text-center">
                            Carregando livros...
                        </p>
                    )}

                    {erro && (
                        <div className="alert alert-danger">
                            {erro}
                        </div>
                    )}

                    {!carregando && !erro && livros.length === 0 && (
                        <p className="text-center text-muted">
                            Nenhum livro cadastrado.
                        </p>
                    )}

                    {!carregando && !erro && livros.length > 0 && (
                        <div className="table-responsive">
                            <table className="table table-striped table-hover">
                                <thead className="table-dark">
                                    <tr>
                                        <th>ID</th>
                                        <th>Título</th>
                                        <th>ISBN</th>
                                        <th>Quantidade</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {livros.map((livro) => (
                                        <tr key={livro.id}>
                                            <td>{livro.id}</td>
                                            <td>{livro.titulo}</td>
                                            <td>{livro.isbn}</td>
                                            <td>{livro.quantidade}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                </div>

                <div className="card-footer text-muted">
                    Total de livros: {livros.length}
                </div>
            </div>
        </div>
    );
}

export default App;
