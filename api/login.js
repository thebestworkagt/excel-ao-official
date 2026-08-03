// api/login.js
const { createClient } = require('@supabase/supabase-js');

// ============================================================
// CONFIGURAÇÃO DO SUPABASE
// ============================================================
const SUPABASE_URL = 'https://ybbrzvvuqmuzwogtodyu.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InliYnJ6dnZ1cW11endvZ3RvZHl1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU3NTU2NDYsImV4cCI6MjEwMTMzMTY0Nn0.aofXE-Mnb4jCGyNlk7lJJOoZzqCETqE9M75GEeXtips';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

module.exports = async (req, res) => {
    // Permitir CORS
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    // ===== ROTA DE LOGIN =====
    if (req.method === 'POST') {
        const { codigo } = req.body;

        if (!codigo) {
            return res.status(400).json({ valido: false, mensagem: 'Código obrigatório.' });
        }

        try {
            const { data: alunos, error } = await supabase
                .from('alunos')
                .select('*')
                .eq('codigo', codigo);

            if (error) throw error;

            if (!alunos || alunos.length === 0) {
                return res.json({ valido: false, mensagem: 'Código inválido.' });
            }

            const aluno = alunos[0];

            if (aluno.status !== 'Ativo') {
                return res.json({ valido: false, mensagem: 'Conta bloqueada.' });
            }

            await supabase
                .from('alunos')
                .update({
                    ultimo_login: new Date().toISOString(),
                    total_logins: (aluno.total_logins || 0) + 1
                })
                .eq('id', aluno.id);

            return res.json({
                valido: true,
                tipo: aluno.tipo || 'aluno',
                nome: aluno.nome || 'Aluno',
                email: aluno.email || '',
                acesso_videos: aluno.acesso_videos !== false
            });

        } catch (error) {
            console.error('Erro no login:', error);
            return res.status(500).json({ valido: false, mensagem: 'Erro interno.' });
        }
    }

    // Se não for POST, devolve erro
    res.status(405).json({ error: 'Método não permitido.' });
};
