-- Bônus de cadastro: todo atleta começa com 20 pontos.
-- Soma 20 à fórmula de pontos nas três funções que a calculam
-- (painel do atleta, fila de e-mails e painel admin).
do $$
declare f text; d text; novo text;
begin
  foreach f in array array['c5k_estado_interno','c5k_emails_fila','c5k_admin_painel'] loop
    d := pg_get_functiondef(('public.' || f)::regproc);
    novo := replace(d,
      '(select count(*) from c5k_treinos t where t.atleta_id = a.id) * 10',
      '20 + (select count(*) from c5k_treinos t where t.atleta_id = a.id) * 10');
    if novo = d or (length(novo) - length(d)) <> 5 then
      raise exception 'Trecho de pontos não encontrado exatamente uma vez em %', f;
    end if;
    execute novo;
  end loop;
end $$;
