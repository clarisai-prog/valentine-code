-- 027_backfill_signo.sql
-- Backfill do signo a partir do aniversário (nasc_criador/nasc_destinatario,
-- formato 'MM-DD'). O wizard só calculava o signo pra exibir o chip e NUNCA
-- gravava → signo_criador/signo_destinatario ficavam sempre null no banco. A
-- gravação passou a ser server-side no create/PATCH; este backfill cobre os
-- presentes JÁ existentes que têm aniversário mas não têm signo.
--
-- Os limites espelham lib/astrologia/calcularSigno.ts. Idempotente (só onde falta).
-- ════════════════════════════════════════════════════════════════════════════

create or replace function public._signo_de_nasc(nasc text)
returns text language sql immutable as $$
  select case
    when nasc is null or nasc !~ '^[0-9]{2}-[0-9]{2}$' then null
    else (
      with v as (
        select split_part(nasc, '-', 1)::int as m, split_part(nasc, '-', 2)::int as d
      )
      select case
        when (m=3  and d>=21) or (m=4  and d<=19) then 'Áries'
        when (m=4  and d>=20) or (m=5  and d<=20) then 'Touro'
        when (m=5  and d>=21) or (m=6  and d<=20) then 'Gêmeos'
        when (m=6  and d>=21) or (m=7  and d<=22) then 'Câncer'
        when (m=7  and d>=23) or (m=8  and d<=22) then 'Leão'
        when (m=8  and d>=23) or (m=9  and d<=22) then 'Virgem'
        when (m=9  and d>=23) or (m=10 and d<=22) then 'Libra'
        when (m=10 and d>=23) or (m=11 and d<=21) then 'Escorpião'
        when (m=11 and d>=22) or (m=12 and d<=21) then 'Sagitário'
        when (m=12 and d>=22) or (m=1  and d<=19) then 'Capricórnio'
        when (m=1  and d>=20) or (m=2  and d<=18) then 'Aquário'
        when (m=2  and d>=19) or (m=3  and d<=20) then 'Peixes'
      end from v
    )
  end;
$$;

update public.presentes
set signo_criador = public._signo_de_nasc(nasc_criador)
where signo_criador is null and nasc_criador is not null;

update public.presentes
set signo_destinatario = public._signo_de_nasc(nasc_destinatario)
where signo_destinatario is null and nasc_destinatario is not null;

drop function public._signo_de_nasc(text);
