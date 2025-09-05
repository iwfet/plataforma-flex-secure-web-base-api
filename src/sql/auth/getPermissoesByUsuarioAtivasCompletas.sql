SELECT t.id, t.nome_tela as "nomeTela", t.path, t.descricao, t.ativo,
       t.ordem, t.tela_pai_id as "telaPaiId", t.icone
FROM telas t
         JOIN papel_permissao_tela ppt ON t.id = ppt.tela_id
         JOIN usuario_papel up ON ppt.papel_id = up.papel_id
WHERE up.usuario_id = $1
  AND t.ativo = true