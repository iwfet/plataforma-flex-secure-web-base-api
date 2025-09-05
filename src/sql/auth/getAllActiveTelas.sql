SELECT id, nome_tela as "nomeTela", path, descricao, ativo,
       ordem, tela_pai_id as "telaPaiId", icone
FROM telas
WHERE ativo = true
