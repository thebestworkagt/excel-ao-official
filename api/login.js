// api/login.js
const { createClient } = require('@supabase/supabase-js');

// ============================================================
// CONFIGURAÇÃO DO SUPABASE
// ============================================================
const SUPABASE_URL = 'https://ybbrzvvuqmuzwogtodyu.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InliYnJ6dnZ1cW11endvZ3RvZHl1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU3NTU2NDYsImV4cCI6MjEwMTMzMTY0Nn0.aofXE-Mnb4jCGyNlk7lJJOoZzqCETqE9M75GEeXtips';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

module.exports = async (req, res) => {
    // ===== CORS =====
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS,PATCH,DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    // ===== APENAS POST =====
    if (req.method !== 'POST') {
        return res.status(405).json({ erro: 'Método não permitido. Use POST.' });
    }

    try {
        const { codigo } = req.body;
        console.log('📥 Recebido código:', codigo);

        if (!codigo) {
            return res.status(400).json({ valido: false, mensagem: 'Código obrigatório.' });
        }

        // 1. Buscar aluno pelo código
        const { data: alunos, error } = await supabase
            .from('alunos')
            .select('*')
            .eq('codigo', codigo);

        if (error) {
            console.error('❌ Erro no Supabase:', error);
            return res.status(500).json({ valido: false, mensagem: 'Erro na base de dados.' });
        }

        if (!alunos || alunos.length === 0) {
            return res.status(200).json({ valido: false, mensagem: 'Código inválido.' });
        }

        const aluno = alunos[0];
        console.log('✅ Aluno encontrado:', aluno.nome);

        // 2. Verificar status
        if (aluno.status !== 'Ativo') {
            return res.status(200).json({ valido: false, mensagem: 'Conta bloqueada.' });
        }

        // 3. Atualizar login
        await supabase
            .from('alunos')
            .update({
                ultimo_login: new Date().toISOString(),
                total_logins: (aluno.total_logins || 0) + 1
            })
            .eq('id', aluno.id);

        // 4. Resposta de sucesso
        return res.status(200).json({
            valido: true,
            tipo: aluno.tipo || 'aluno',
            nome: aluno.nome || 'Aluno',
            email: aluno.email || '',
            acesso_videos: aluno.acesso_videos !== false
        });

    } catch (error) {
        console.error('💥 ERRO FATAL:', error);
        return res.status(500).json({
            valido: false,
            mensagem: 'Erro interno do servidor.',
            detalhe: error.message
        });
    }
};
