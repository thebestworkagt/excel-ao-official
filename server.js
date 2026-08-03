// server.js
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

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
app.post('/api/login', async (req, res) => {
    const { codigo } = req.body;

    if (!codigo) {
        return res.status(400).json({ valido: false, mensagem: 'Código obrigatório.' });
    }

    try {
        // 1. Buscar o aluno pelo código
        const { data: alunos, error } = await supabase
            .from('alunos')
            .select('*')
            .eq('codigo', codigo);

        if (error) throw error;

        if (!alunos || alunos.length === 0) {
            return res.json({ valido: false, mensagem: 'Código inválido.' });
        }

        const aluno = alunos[0];

        // 2. Verificar se o aluno está ativo
        if (aluno.status !== 'Ativo') {
            return res.json({ valido: false, mensagem: 'Conta bloqueada.' });
        }

        // 3. Atualizar o último login
        await supabase
            .from('alunos')
            .update({
                ultimo_login: new Date().toISOString(),
                total_logins: (aluno.total_logins || 0) + 1
            })
            .eq('id', aluno.id);

        // 4. Responder com sucesso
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

// ===== ROTA PARA LISTAR ALUNOS (Admin) =====
app.get('/api/alunos', async (req, res) => {
    try {
        const { data: alunos, error } = await supabase
            .from('alunos')
            .select('*')
            .order('id', { ascending: true });

        if (error) throw error;
        res.json(alunos);
    } catch (error) {
        console.error('Erro ao listar alunos:', error);
        res.status(500).json({ error: 'Erro ao listar alunos.' });
    }
});

// ===== ROTA PARA ADICIONAR ALUNO (Admin) =====
app.post('/api/alunos', async (req, res) => {
    const { nome, email, codigo, senha, tipo, status, acesso_videos } = req.body;

    if (!nome || !codigo) {
        return res.status(400).json({ error: 'Nome e código são obrigatórios.' });
    }

    try {
        const { data, error } = await supabase
            .from('alunos')
            .insert({
                nome,
                email,
                codigo,
                senha: senha || '123456',
                tipo: tipo || 'aluno',
                status: status || 'Ativo',
                acesso_videos: acesso_videos !== false
            })
            .select();

        if (error) throw error;
        res.status(201).json(data[0]);
    } catch (error) {
        console.error('Erro ao adicionar aluno:', error);
        res.status(500).json({ error: 'Erro ao adicionar aluno.' });
    }
});

// ===== ROTA PARA BLOQUEAR/DESBLOQUEAR ALUNO (Admin) =====
app.patch('/api/alunos/:id/status', async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['Ativo', 'Bloqueado'].includes(status)) {
        return res.status(400).json({ error: 'Status inválido.' });
    }

    try {
        const { data, error } = await supabase
            .from('alunos')
            .update({ status })
            .eq('id', id)
            .select();

        if (error) throw error;
        res.json(data[0]);
    } catch (error) {
        console.error('Erro ao alterar status:', error);
        res.status(500).json({ error: 'Erro ao alterar status.' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`✅ Servidor rodando na porta ${PORT}`);
});
