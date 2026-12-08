-- Samstagsrunde (Dezember 2026): eigene Tabellen runde_*, unabhängig von allem anderen.
-- Gespeichert werden nur frei gewählte Spitznamen, Antworten und anonyme Fragen.
-- Räume (und damit alles darin) werden nach einem Tag automatisch gelöscht.
-- Zugriff nur über die Funktionen unten (RLS an, keine Richtlinien = kein direkter Tabellenzugriff).

create table if not exists public.runde_raum(
  code text primary key,
  schluessel uuid not null default gen_random_uuid(),
  titel text not null default '',
  phase text not null default 'warten',   -- warten | offen | zu | ende
  schritt int not null default -1,
  n_schritte int not null default 0,
  art text not null default '',
  inhalt jsonb,
  start timestamptz,
  dauer int not null default 0,            -- Sekunden, 0 = ohne Uhr
  richtig int,
  erstellt timestamptz not null default now(),
  aktiv timestamptz not null default now()
);
create table if not exists public.runde_spieler(
  id uuid primary key default gen_random_uuid(),
  raum text not null references public.runde_raum(code) on delete cascade,
  name text not null,
  figur text not null default '',
  punkte int not null default 0,
  letzte int not null default 0,
  serie int not null default 0,
  raus boolean not null default false,
  gesehen timestamptz not null default now(),
  erstellt timestamptz not null default now()
);
create unique index if not exists runde_spieler_name on public.runde_spieler(raum, lower(name)) where not raus;
create index if not exists runde_spieler_raum on public.runde_spieler(raum);
create table if not exists public.runde_antwort(
  spieler uuid not null references public.runde_spieler(id) on delete cascade,
  raum text not null references public.runde_raum(code) on delete cascade,
  schritt int not null,
  wahl int,
  text text,
  ms int not null default 0,
  punkte int not null default 0,
  richtig boolean,
  versteckt boolean not null default false,
  primary key(spieler, schritt)
);
create index if not exists runde_antwort_raum on public.runde_antwort(raum, schritt);
create table if not exists public.runde_frage(
  id uuid primary key default gen_random_uuid(),
  raum text not null references public.runde_raum(code) on delete cascade,
  spieler uuid references public.runde_spieler(id) on delete cascade,
  text text not null,
  versteckt boolean not null default false,
  erstellt timestamptz not null default now()
);
create index if not exists runde_frage_raum on public.runde_frage(raum);
alter table public.runde_raum enable row level security;
alter table public.runde_spieler enable row level security;
alter table public.runde_antwort enable row level security;
alter table public.runde_frage enable row level security;
revoke all on public.runde_raum, public.runde_spieler, public.runde_antwort, public.runde_frage from anon, authenticated;

-- Moderation: neuen Raum anlegen
create or replace function public.runde_neu(p_titel text, p_n int)
returns json language plpgsql security definer set search_path = public as $$
declare v_code text; v_key uuid;
begin
  delete from runde_raum where aktiv < now() - interval '1 day';
  if (select count(*) from runde_raum where erstellt > now() - interval '1 hour') > 200 then raise exception 'zu_viele'; end if;
  loop
    v_code := (1000 + floor(random()*9000))::int::text;
    exit when not exists(select 1 from runde_raum where code = v_code);
  end loop;
  insert into runde_raum(code, titel, n_schritte) values (v_code, left(coalesce(p_titel,''),100), greatest(coalesce(p_n,0),0))
    returning schluessel into v_key;
  return json_build_object('code', v_code, 'schluessel', v_key);
end $$;

-- Moderation: Gesamtstand für die Leinwand
create or replace function public.runde_board(p_code text, p_key uuid)
returns json language plpgsql security definer set search_path = public as $$
declare r runde_raum;
begin
  select * into r from runde_raum where code = p_code and schluessel = p_key;
  if not found then return json_build_object('fehlt', true); end if;
  return json_build_object(
    'code', r.code, 'phase', r.phase, 'schritt', r.schritt, 'art', r.art, 'dauer', r.dauer, 'richtig', r.richtig,
    'rest_ms', case when r.phase = 'offen' and r.dauer > 0 then greatest(0, r.dauer*1000 - floor(extract(epoch from now() - r.start)*1000))::int end,
    'spieler', coalesce((select json_agg(json_build_object('id', s.id, 'name', s.name, 'figur', s.figur, 'punkte', s.punkte,
        'letzte', s.letzte, 'serie', s.serie) order by s.punkte desc, s.erstellt)
      from runde_spieler s where s.raum = r.code and not s.raus), '[]'::json),
    'antworten', (select count(*) from runde_antwort a join runde_spieler s on s.id = a.spieler
      where a.raum = r.code and a.schritt = r.schritt and not s.raus),
    'verteilung', coalesce((select json_object_agg(w, n) from (select a.wahl w, count(*) n from runde_antwort a
      join runde_spieler s on s.id = a.spieler
      where a.raum = r.code and a.schritt = r.schritt and a.wahl is not null and not s.raus group by a.wahl) x), '{}'::json),
    'woerter', coalesce((select json_agg(json_build_object('t', t, 'n', n) order by n desc, t) from (
      select min(a.text) t, count(*) n from runde_antwort a join runde_spieler s on s.id = a.spieler
      where a.raum = r.code and a.schritt = r.schritt and a.text is not null and not a.versteckt and not s.raus
      group by lower(a.text)) x), '[]'::json),
    'fragen', coalesce((select json_agg(json_build_object('id', f.id, 't', f.text) order by f.erstellt)
      from runde_frage f where f.raum = r.code and not f.versteckt), '[]'::json)
  );
end $$;

-- Moderation: Schritt zeigen, öffnen oder schließen
create or replace function public.runde_steuer(p_code text, p_key uuid, p_phase text, p_schritt int, p_art text, p_inhalt jsonb, p_dauer int)
returns json language plpgsql security definer set search_path = public as $$
begin
  if p_phase not in ('warten','offen','zu','ende') then raise exception 'phase'; end if;
  update runde_raum set
    phase = p_phase,
    schritt = coalesce(p_schritt, schritt),
    art = coalesce(left(p_art, 20), art),
    inhalt = coalesce(p_inhalt, inhalt),
    start = case when p_phase = 'offen' then now() else start end,
    dauer = case when p_phase = 'offen' then least(greatest(coalesce(p_dauer, 0), 0), 600) else dauer end,
    richtig = case when p_phase = 'offen' then null else richtig end,
    aktiv = now()
  where code = p_code and schluessel = p_key;
  return public.runde_board(p_code, p_key);
end $$;

-- Moderation: Quizfrage auflösen und Punkte vergeben (nur einmal je Schritt)
create or replace function public.runde_aufloesen(p_code text, p_key uuid, p_richtig int)
returns json language plpgsql security definer set search_path = public as $$
declare r runde_raum; v_ms numeric;
begin
  select * into r from runde_raum where code = p_code and schluessel = p_key for update;
  if not found then return json_build_object('fehlt', true); end if;
  if r.phase = 'offen' then
    v_ms := greatest(r.dauer, 1) * 1000.0;
    update runde_antwort a set richtig = (a.wahl = p_richtig),
      punkte = case when a.wahl = p_richtig then round(1000 - 500 * least(a.ms, v_ms) / v_ms)::int else 0 end
      where a.raum = r.code and a.schritt = r.schritt;
    update runde_spieler s set
      serie = case when x.ok then s.serie + 1 else 0 end,
      letzte = case when x.ok then x.p + least(s.serie * 100, 500) else 0 end,
      punkte = s.punkte + case when x.ok then x.p + least(s.serie * 100, 500) else 0 end
    from (select sp.id, coalesce(a.richtig, false) ok, coalesce(a.punkte, 0) p from runde_spieler sp
          left join runde_antwort a on a.spieler = sp.id and a.schritt = r.schritt where sp.raum = r.code) x
    where s.id = x.id;
    update runde_raum set phase = 'zu', richtig = p_richtig, aktiv = now() where code = r.code;
  end if;
  return public.runde_board(p_code, p_key);
end $$;

-- Moderation: Spitznamen, Wörter oder Fragen ausblenden
create or replace function public.runde_raus(p_code text, p_key uuid, p_id uuid)
returns json language plpgsql security definer set search_path = public as $$
begin
  update runde_spieler s set raus = true from runde_raum r
    where s.id = p_id and s.raum = r.code and r.code = p_code and r.schluessel = p_key;
  return public.runde_board(p_code, p_key);
end $$;
create or replace function public.runde_text_aus(p_code text, p_key uuid, p_text text)
returns json language plpgsql security definer set search_path = public as $$
begin
  update runde_antwort a set versteckt = true from runde_raum r
    where a.raum = r.code and r.code = p_code and r.schluessel = p_key and a.schritt = r.schritt and lower(a.text) = lower(p_text);
  return public.runde_board(p_code, p_key);
end $$;
create or replace function public.runde_frage_aus(p_code text, p_key uuid, p_id uuid)
returns json language plpgsql security definer set search_path = public as $$
begin
  update runde_frage f set versteckt = true from runde_raum r
    where f.id = p_id and f.raum = r.code and r.code = p_code and r.schluessel = p_key;
  return public.runde_board(p_code, p_key);
end $$;

-- Publikum: mit Spitzname beitreten
create or replace function public.runde_beitreten(p_code text, p_name text, p_figur text)
returns json language plpgsql security definer set search_path = public as $$
declare r runde_raum; v_name text := btrim(regexp_replace(coalesce(p_name,''), '\s+', ' ', 'g')); v_id uuid;
begin
  select * into r from runde_raum where code = p_code;
  if not found then return json_build_object('fehler', 'kein_raum'); end if;
  if r.phase = 'ende' then return json_build_object('fehler', 'vorbei'); end if;
  if char_length(v_name) < 2 or char_length(v_name) > 16 then return json_build_object('fehler', 'laenge'); end if;
  if exists(select 1 from runde_spieler where raum = r.code and lower(name) = lower(v_name) and not raus) then
    return json_build_object('fehler', 'vergeben'); end if;
  if (select count(*) from runde_spieler where raum = r.code) >= 150 then return json_build_object('fehler', 'voll'); end if;
  insert into runde_spieler(raum, name, figur) values (r.code, v_name, left(coalesce(p_figur,''), 20)) returning id into v_id;
  return json_build_object('id', v_id, 'name', v_name);
end $$;

-- Publikum: aktueller Stand (etwa jede Sekunde)
create or replace function public.runde_status(p_code text, p_id uuid)
returns json language plpgsql security definer set search_path = public as $$
declare r runde_raum; s runde_spieler; a runde_antwort; v_platz int; v_anz int;
begin
  select * into r from runde_raum where code = p_code;
  if not found then return json_build_object('fehlt', true); end if;
  select * into s from runde_spieler where id = p_id and raum = p_code;
  if not found then return json_build_object('fehlt', true); end if;
  if s.raus then return json_build_object('raus', true); end if;
  update runde_spieler set gesehen = now() where id = s.id and gesehen < now() - interval '15 seconds';
  select * into a from runde_antwort where spieler = s.id and schritt = r.schritt;
  select count(*) + 1 into v_platz from runde_spieler where raum = r.code and not raus and punkte > s.punkte;
  select count(*) into v_anz from runde_spieler where raum = r.code and not raus;
  return json_build_object(
    'titel', r.titel, 'phase', r.phase, 'schritt', r.schritt, 'n_schritte', r.n_schritte, 'art', r.art, 'dauer', r.dauer,
    'inhalt', case when r.phase in ('offen','zu') then r.inhalt end,
    'rest_ms', case when r.phase = 'offen' and r.dauer > 0 then greatest(0, r.dauer*1000 - floor(extract(epoch from now() - r.start)*1000))::int end,
    'seit_ms', case when r.phase = 'offen' then floor(extract(epoch from now() - r.start)*1000)::int end,
    'richtig', case when r.phase = 'zu' then r.richtig end,
    'wahl', a.wahl, 'text', a.text, 'ok', a.richtig,
    'verteilung', case when r.phase = 'zu' then coalesce((select json_object_agg(w, n) from (select x.wahl w, count(*) n from runde_antwort x
      join runde_spieler sp on sp.id = x.spieler where x.raum = r.code and x.schritt = r.schritt and x.wahl is not null and not sp.raus group by x.wahl) q), '{}'::json) end,
    'name', s.name, 'figur', s.figur, 'punkte', s.punkte, 'letzte', s.letzte, 'serie', s.serie,
    'platz', v_platz, 'anzahl', v_anz,
    'fragen', (select count(*) from runde_frage where spieler = s.id)
  );
end $$;

-- Publikum: antworten (Auswahl oder kurzer Text), nur einmal je Schritt
create or replace function public.runde_antworten(p_code text, p_id uuid, p_schritt int, p_wahl int, p_text text)
returns json language plpgsql security definer set search_path = public as $$
declare r runde_raum; v_ms int; v_text text := nullif(btrim(regexp_replace(coalesce(p_text,''), '\s+', ' ', 'g')), '');
begin
  select * into r from runde_raum where code = p_code;
  if not found or r.phase <> 'offen' or r.schritt <> p_schritt then return json_build_object('ok', false, 'grund', 'zu_spaet'); end if;
  if not exists(select 1 from runde_spieler where id = p_id and raum = p_code and not raus) then return json_build_object('ok', false, 'grund', 'fehlt'); end if;
  v_ms := floor(extract(epoch from now() - r.start)*1000)::int;
  if r.dauer > 0 and v_ms > r.dauer*1000 + 1500 then return json_build_object('ok', false, 'grund', 'zu_spaet'); end if;
  if v_text is not null and char_length(v_text) > 40 then v_text := left(v_text, 40); end if;
  if p_wahl is null and v_text is null then return json_build_object('ok', false, 'grund', 'leer'); end if;
  insert into runde_antwort(spieler, raum, schritt, wahl, text, ms) values (p_id, p_code, p_schritt, p_wahl, v_text, least(v_ms, greatest(r.dauer,1)*1000))
    on conflict do nothing;
  return json_build_object('ok', true);
end $$;

-- Publikum: anonyme Frage in die Fragenbox (höchstens 5 je Person)
create or replace function public.runde_frage_stellen(p_code text, p_id uuid, p_text text)
returns json language plpgsql security definer set search_path = public as $$
declare v_text text := btrim(regexp_replace(coalesce(p_text,''), '\s+', ' ', 'g'));
begin
  if not exists(select 1 from runde_spieler s join runde_raum r on r.code = s.raum
      where s.id = p_id and s.raum = p_code and not s.raus and r.phase <> 'ende') then return json_build_object('ok', false, 'grund', 'fehlt'); end if;
  if char_length(v_text) < 3 then return json_build_object('ok', false, 'grund', 'kurz'); end if;
  if (select count(*) from runde_frage where spieler = p_id) >= 5 then return json_build_object('ok', false, 'grund', 'genug'); end if;
  insert into runde_frage(raum, spieler, text) values (p_code, p_id, left(v_text, 240));
  return json_build_object('ok', true);
end $$;

revoke all on function public.runde_neu, public.runde_board, public.runde_steuer, public.runde_aufloesen, public.runde_raus,
  public.runde_text_aus, public.runde_frage_aus, public.runde_beitreten, public.runde_status, public.runde_antworten,
  public.runde_frage_stellen from public;
grant execute on function public.runde_neu, public.runde_board, public.runde_steuer, public.runde_aufloesen, public.runde_raus,
  public.runde_text_aus, public.runde_frage_aus, public.runde_beitreten, public.runde_status, public.runde_antworten,
  public.runde_frage_stellen to anon, authenticated;
