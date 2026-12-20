-- Prazo do desconto: 30 dias depois do treino de 5 km (s8-sab).
-- Expõe a data desse treino (fim_em) no painel do atleta, na fila de e-mails e no painel admin.
do $$
declare d text; fim constant text := '(select t.concluido_em from c5k_treinos t where t.atleta_id = a.id and t.treino = ''s8-sab'')';
  function_pairs text[][] := array[
    array['c5k_estado_interno', '''posts'', coalesce(', '''fim_em'', ' || fim || ',' || chr(10) || '    ''posts'', coalesce('],
    array['c5k_emails_fila', 'from c5k_atletas a where a.email is not null and a.email_ok', ', ' || fim || ' as fim_em' || chr(10) || '      from c5k_atletas a where a.email is not null and a.email_ok'],
    array['c5k_emails_fila', 'c.lista, c.pontos', 'c.lista, c.pontos, c.fim_em'],
    array['c5k_admin_painel', 'from c5k_atletas a left join c5k_saude', ', ' || fim || ' as fim_em' || chr(10) || '      from c5k_atletas a left join c5k_saude']
  ];
  i int;
begin
  for i in 1..array_length(function_pairs, 1) loop
    d := pg_get_functiondef(('public.' || function_pairs[i][1])::regproc);
    if (length(d) - length(replace(d, function_pairs[i][2], ''))) / length(function_pairs[i][2]) <> 1 then
      raise exception 'Trecho não encontrado exatamente uma vez em %: %', function_pairs[i][1], function_pairs[i][2];
    end if;
    execute replace(d, function_pairs[i][2], function_pairs[i][3]);
  end loop;
end $$;
