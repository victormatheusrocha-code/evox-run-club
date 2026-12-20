-- Compara WhatsApp sem o código do país (55): "5541999999999" e "41999999999" são o mesmo número.
-- Corrige o login (c5k_entrar) e a checagem de cadastro repetido (c5k_cadastrar).
create or replace function public.c5k_whats_norm(p text)
returns text language sql immutable set search_path to 'public' as $$
  select case when length(d) in (12, 13) and left(d, 2) = '55' then substr(d, 3) else d end
  from (select regexp_replace(coalesce(p, ''), '\D', '', 'g') as d) x;
$$;

create or replace function public.c5k_entrar(p_whatsapp text)
 returns uuid language plpgsql security definer set search_path to 'public'
as $function$
declare v uuid;
begin
  select token into v from c5k_atletas
   where c5k_whats_norm(whatsapp) = c5k_whats_norm(p_whatsapp)
   order by criado_em desc limit 1;
  if v is null then raise exception 'Não achamos cadastro com esse WhatsApp.'; end if;
  return v;
end $function$;

do $$
declare d text; velho constant text := 'from c5k_atletas where whatsapp = p_whatsapp) >= 3';
begin
  d := pg_get_functiondef('public.c5k_cadastrar'::regproc);
  if (length(d) - length(replace(d, velho, ''))) / length(velho) <> 1 then
    raise exception 'Trecho não encontrado em c5k_cadastrar';
  end if;
  execute replace(d, velho, 'from c5k_atletas where c5k_whats_norm(whatsapp) = c5k_whats_norm(p_whatsapp)) >= 3');
end $$;
