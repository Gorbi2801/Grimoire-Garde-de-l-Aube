-- Ajout du grade « Aumônier de la Garde » au calcul des niveaux de Suivi
create or replace function public.garde_grade_level(grade text)
returns integer
language sql
immutable
as $$
  select case trim(coalesce(grade, ''))
    when 'Commandeur de l''Aube' then 4
    when 'Sénéchal de l''Aube' then 4
    when 'Exécuteur de la Garde' then 3
    when 'Traqueur de la Garde' then 2
    when 'Patrouilleur de la Garde' then 1
    when 'Aumônier de la Garde' then 1
    when 'Aspirant de la Garde' then 1
    else 0
  end;
$$;

revoke all on function public.garde_grade_level(text) from public;
grant execute on function public.garde_grade_level(text) to authenticated;
