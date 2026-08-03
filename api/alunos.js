// api/alunos.js
const { createClient } = require('@supabase/supabase-js');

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

    // ===== LISTAR ALUNOS (GET) =====
    if (req.method === 'GET') {
        try {
            const { data: alunos, error } = await supabase
                .from('alunos')
                .select('*')
                .order('id', { ascending: true });

            if (error) {
                return res.status(500).json({ error: 'Erro ao listar alunos.' });
            }

            return res.json(alunos);
        } catch (error) {
            return res.status(500).json({ error: 'Erro interno.' });
        }
    }

    // ===== ADICIONAR ALUNO (POST) =====
    if (req.method === 'POST') {
        try {
            const { nome, email, codigo, senha, tipo, status, acesso_videos } = req.body;

            if (!nome || !codigo) {
                return res.status(400).json({ error: 'Nome e código são obrigatórios.' });
            }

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

            if (error) {
                return res.status(500).json({ error: error.message });
            }

            return res.status(201).json(data);
        } catch (error) {
            return res.status(500).json({ error: 'Erro interno.' });
        }
    }

    // ===== MÉTODO NÃO PERMITIDO =====
    res.status(405).json({ error: 'Método não permitido.' });
};
