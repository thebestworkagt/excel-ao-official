// api/login.js
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());
app.use(express.json());

// ============================================================
// CONFIGURAÇÃO DO SUPABASE
// ============================================================
const SUPABASE_URL = 'https://ybbrzvvuqmuzwogtodyu.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InliYnJ6dnZ1cW11endvZ3RvZHl1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU3NTU2NDYsImV4cCI6MjEwMTMzMTY0Nn0.aofXE-Mnb4jCGyNlk7lJJOoZzqCETqE9M75GEeXtips';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ===== ROTA DE LOGIN =====
app.post('/login', async (req, res) => {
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

        res.json({
            valido: true,
            tipo: aluno.tipo || 'aluno',
            nome: aluno.nome || 'Aluno',
            email: aluno.email || '',
            acesso_videos: aluno.acesso_videos !== false
        });

    } catch (error) {
        console.error('Erro no login:', error);
        res.status(500).json({ valido: false, mensagem: 'Erro interno.' });
    }
});

module.exports = app;
