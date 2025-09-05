SELECT
    CASE
        WHEN et.method IS NOT NULL THEN et.method || ' ' || et.endpoint
        ELSE et.endpoint
        END AS endpoint
FROM endpoint_telas et
         JOIN papel_permissao_tela ppt ON et.tela_id = ppt.tela_id
         JOIN usuario_papel up ON ppt.papel_id = up.papel_id
WHERE up.usuario_id = $1
  AND (SELECT ativo FROM telas t WHERE t.id = et.tela_id) = true