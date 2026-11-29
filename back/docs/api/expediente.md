# Contratos: expediente, consultas y pacientes (pantallas de Said)

> **Propuesta del frontend.** Backend (Yamil, Jorge) confirma o ajusta antes de programar. Si algo cambia, se actualiza
> este archivo y `front/src/features/expediente/tipos.ts`.

Convenciones: base `/api`; las rutas siguen los borradores de `back/src/modules/*/README.md`, JSON en snake_case, `Authorization: Bearer <token>`, fechas ISO 8601 (UTC),
errores `{ "detail": "mensaje" }` con 400/422 (validación), 401, 404, 405 y 409 (conflicto).

## Endpoints

| # | Método | Ruta | Recibe | Regresa | Códigos | Pantalla | Módulo |
|---|---|---|---|---|---|---|---|
| 1 | GET | `/api/pacientes/{id}` | — | `PacienteResumen` | 200, 404 | Vista del expediente | pacientes |
| 2 | GET | `/api/pacientes/{id}/alergias` | — | `Alergia[]` | 200, 404 | Vista del expediente | pacientes |
| 3 | POST | `/api/pacientes/{id}/alergias` | `{ sustancia, reaccion?, severidad }` | `Alergia` | 201, 422 | Historia clínica | pacientes |
| 4 | GET | `/api/pacientes/{id}/consultas?limit&offset` | — | `{ items: Consulta[], total }` (más reciente primero) | 200, 404 | Vista del expediente, Nueva consulta | consultas |
| 5 | POST | `/api/pacientes/{id}/consultas` | `ConsultaInput` | `Consulta` | 201, 409, 422 | Nueva consulta | consultas |
| 6 | GET | `/api/consultas/{id}` | — | `Consulta` | 200, 404 | Nueva consulta | consultas |
| 7 | POST | `/api/pacientes/{id}/notas` | `{ consulta_id, texto, corrige_a_nota_id }` | `NotaEvolucion` | 201, 422 | Nota de corrección | expediente |
| 8 | GET | `/api/pacientes/{id}/consentimientos?vigente=true` | — | `Consentimiento[]` | 200 | Nueva consulta | consentimientos |
| 9 | GET | `/api/pacientes/{id}/historia-clinica` | — | `HistoriaClinica` | 200, 404 | Historia clínica | expediente |
| 10 | PUT | `/api/pacientes/{id}/historia-clinica` | `HistoriaClinicaInput` | `HistoriaClinica` | 200, 422 | Historia clínica | expediente |
| 11 | GET | `/api/usuarios/me` | token | `Medico` | 200, 401 | Las tres | usuarios |

## Reglas que valida el backend

- `POST /consultas` guarda en una transacción la nota y sus procedimientos. `fecha_hora`, `medico` y `creada_en` los pone el servidor desde el token (NOM-004).
- Notas y procedimientos no tienen `PUT`, `PATCH` ni `DELETE` (responden 405). Una corrección es una nota nueva con `corrige_a_nota_id`.
- Si un procedimiento no tiene consentimiento firmado de su tipo: `409 { "detail": "Falta consentimiento firmado para relleno" }`.
- `proxima_revaloracion` actualiza al paciente; por defecto es la fecha de la consulta + 15 días.
- Historia clínica: obligatorios `exploracion_fisica.descripcion`, `diagnostico` y `plan_tratamiento`.
- Cada escritura registra un evento en `bitacora`.

## Modelos

Los tipos exactos están en [`front/src/features/expediente/tipos.ts`](../../../front/src/features/expediente/tipos.ts).

| Modelo | Campos |
|---|---|
| PacienteResumen | id, folio, nombre_completo, fecha_nacimiento, edad, sexo (`F`/`M`/`Otro`), telefono, alergias (Alergia[]), fecha_registro, proxima_revaloracion (date \| null), estado (`activo`/`revaloracion`/`alta`) |
| Alergia | id, sustancia, reaccion \| null, severidad (`leve`/`moderada`/`grave`) |
| Consulta | id, paciente_id, fecha_hora, motivo, nota (NotaEvolucion), procedimientos (Procedimiento[]), medico (Medico) |
| NotaEvolucion | id, texto, diagnostico \| null, indicaciones \| null, signos_vitales ({ tension_arterial, frecuencia_cardiaca, peso_kg, temperatura_c } \| null), corrige_a_nota_id \| null, creada_en, medico |
| Procedimiento | id, consulta_id, tipo (`botox`/`relleno`/`laser`/`otro`), nombre, zona, producto, lote \| null, cantidad, unidad (`U`/`ml`/`sesion`), observaciones \| null, consentimiento_id |
| ConsultaInput | motivo, nota { texto, diagnostico?, indicaciones?, signos_vitales? }, procedimientos (sin id ni consulta_id), proxima_revaloracion? |
| Antecedente | clave, etiqueta, presente (bool \| null), detalle \| null |
| HistoriaClinica | paciente_id, heredofamiliares, personales_patologicos, no_patologicos (Antecedente[]), gineco_obstetricos ({ fecha_ultima_menstruacion, embarazo_actual, lactancia } \| null), exploracion_fisica, diagnostico, plan_tratamiento, pronostico (`bueno`/`reservado`/`malo` \| null), capturada_por_paciente_en \| null, actualizado_en, actualizado_por (Medico) |
| ExploracionFisica | tension_arterial, frecuencia_cardiaca, frecuencia_respiratoria, temperatura_c, peso_kg, talla_m, fototipo (`I`…`VI`), tipo_piel (`normal`/`seca`/`grasa`/`mixta`/`sensible`), descripcion |
| Medico | id, nombre, cedula_profesional |
| Consentimiento | id, tratamiento (tipo de procedimiento o `fotografias`), nombre, firmado_en |

## Por confirmar con Backend

- **Consentimientos (antes de cerrar el contrato, con el módulo `consentimientos`).** Propuesta para `Consentimiento`:
  - `respuesta`: `acepta` / `rechaza`. Una autorización de fotos con `rechaza` nunca cuenta como permiso ni se muestra como "Firmada".
  - `version_formato` (versión del texto que firmó el paciente), `vigente_hasta` (date \| null) y `retirado_en` (datetime \| null, el paciente puede retirar su consentimiento).
  - Vigente = `respuesta = acepta` y `retirado_en` nulo y (`vigente_hasta` nulo o ≥ hoy).
  - Filtros del endpoint 8: `vigente=true|false` según la regla anterior y `tipo=<tratamiento>` (p. ej. `tipo=fotografias`). El 409 de crear consulta usa la misma regla de vigencia.
- **Alergias, una sola fuente.** El encabezado usa `PacienteResumen.alergias` (recurso `Alergia`, endpoints 2 y 3) y la historia clínica tiene el antecedente `alergias` con texto libre. Propuesta: la fuente es el recurso `Alergia`; el antecedente `alergias` queda como nota narrativa y el backend no lo sincroniza. Mientras se decide, la pantalla de historia clínica muestra las alergias registradas junto al campo para cotejarlas.
- La regla 3 de `back/README.md` pide el prefijo del módulo (`/api/<modulo>/...`), pero los borradores de `expediente` y `consultas` anidan bajo `/api/pacientes/{id}/...`. Este contrato sigue los borradores; si Backend aplica la regla 3 al pie de la letra, solo cambian las rutas en `front/src/features/expediente/api.ts`.
- Formato del folio: `EXP-2026-0142` (como en el README de `pacientes`).
