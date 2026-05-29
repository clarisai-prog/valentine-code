-- Seed de solicitações de teste para o painel admin
-- Rode no SQL Editor do Supabase para popular a tabela solicitacoes_usuario

-- Criar alguns usuários de teste se não existirem (opcional — adapte os UUIDs)
-- ou use IDs de usuários já existentes no seu banco

INSERT INTO solicitacoes_usuario (pagamento_id, usuario_id, tipo, motivo, status, created_at)
VALUES
  (
    '00000000-0000-0000-0000-000000000001',
    (SELECT id FROM profiles ORDER BY created_at DESC LIMIT 1),
    'reembolso',
    'Comprei o plano errado, queria o Amor Eterno mas escolhi o Essencial. Pode trocar?',
    'pendente',
    NOW() - INTERVAL '2 hours'
  ),
  (
    '00000000-0000-0000-0000-000000000002',
    (SELECT id FROM profiles ORDER BY created_at DESC LIMIT 1 OFFSET 1),
    'cancelamento',
    'Terminei o relacionamento e não vou mais precisar do presente. Solicito cancelamento.',
    'pendente',
    NOW() - INTERVAL '6 hours'
  ),
  (
    '00000000-0000-0000-0000-000000000003',
    (SELECT id FROM profiles ORDER BY created_at DESC LIMIT 1 OFFSET 2),
    'reembolso',
    'Meu cartão foi clonado e essa compra não foi autorizada por mim.',
    'pendente',
    NOW() - INTERVAL '1 day'
  ),
  (
    '00000000-0000-0000-0000-000000000004',
    (SELECT id FROM profiles ORDER BY created_at DESC LIMIT 1),
    'cancelamento',
    'Criei o presente por engano, ainda não enviei para ninguém.',
    'aprovado',
    NOW() - INTERVAL '3 days'
  ),
  (
    '00000000-0000-0000-0000-000000000005',
    (SELECT id FROM profiles ORDER BY created_at DESC LIMIT 1 OFFSET 3),
    'reembolso',
    'A qualidade das fotos ficou ruim, não gostei do resultado final.',
    'rejeitado',
    NOW() - INTERVAL '5 days'
  )
ON CONFLICT (id) DO NOTHING;

-- Nota: se os pagamentos com esses UUIDs não existirem, remova a FK ou
-- substitua pelos IDs reais de pagamentos_presentes do seu banco.
-- Para usar pagamentos reais, substitua os pagamento_id pelos IDs existentes:
-- SELECT id FROM pagamentos_presentes LIMIT 5;
