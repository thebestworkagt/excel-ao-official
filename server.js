const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// ===== CONFIGURAÇÃO DO AIRTABLE =====
const AIRTABLE_API_KEY = process.env.AIRTABLE_API_KEY;
const AIRTABLE_BASE_ID = process.env.AIRTABLE_BASE_ID;
const TABLE_NAME = 'Alunos';

// ===== ROTA DE LOGIN =====
app.post('/api/login', async (req, res) => {
    const { codigo } = req.body;

    if (!codigo) {
        return res.status(400).json({ valido: false, mensagem: 'Código obrigatório.' });
    }

    try {
        const url = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${TABLE_NAME}?filterByFormula={Código}="${codigo}"`;
        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${AIRTABLE_API_KEY}` }
        });

        const data = await response.json();
        const records = data.records || [];

        if (records.length === 0) {
            return res.json({ valido: false, mensagem: 'Código inválido.' });
        }

        const aluno = records[0].fields;

        if (aluno.Status !== 'Ativo') {
            return res.json({ valido: false, mensagem: 'Conta bloqueada.' });
        }

        await fetch(`https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${TABLE_NAME}/${records[0].id}`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${AIRTABLE_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                fields: {
                    Ultimo_Login: new Date().toISOString(),
                    Total_Logins: (aluno.Total_Logins || 0) + 1
                }
            })
        });

        res.json({
            valido: true,
            tipo: aluno.Tipo || 'aluno',
            nome: aluno.Nome || 'Aluno',
            email: aluno.Email || '',
            acesso_videos: aluno.Acesso_Videos !== false
        });

    } catch (error) {
        console.error('Erro no login:', error);
        res.status(500).json({ valido: false, mensagem: 'Erro interno.' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`✅ API Excel Ao rodando na porta ${PORT}`);
});