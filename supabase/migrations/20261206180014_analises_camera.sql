-- Ponto de vista do globo salvo com a análise (extensão da issue #12), para
-- "Abrir no globo" voltar ao mesmo enquadramento (ex.: zoom num estado).
-- As três colunas andam juntas: ou todas preenchidas, ou todas nulas
-- (análises antigas e as salvas sem câmera abrem na vista padrão).

alter table public.analises
  add column camera_lat double precision
    check (camera_lat is null or camera_lat between -90 and 90),
  add column camera_lng double precision
    check (camera_lng is null or camera_lng between -180 and 180),
  add column camera_altitude double precision
    check (camera_altitude is null or (camera_altitude > 0 and camera_altitude <= 100)),
  add constraint analises_camera_completa check (
    (camera_lat is null) = (camera_lng is null)
    and (camera_lng is null) = (camera_altitude is null)
  );
