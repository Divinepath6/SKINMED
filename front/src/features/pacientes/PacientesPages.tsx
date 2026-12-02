import { useMemo, useState } from 'react';
import '@/styles/global.css';
import '@/styles/tailwind.css';
import '@/styles/tokens.css';
import { useNavigate } from 'react-router';

export type EstadoPaciente =
  | 'Revaloración pendiente'
  | 'En tratamiento'
  | 'Activo'
  | 'Alta';

export interface PacienteItem {
  folio: string;
  nombre: string;
  iniciales: string;
  edad: number;
  ultimaVisita: string;
  diasDesdeUltimaVisita: number;
  proximaCita: string | null;
  estado: EstadoPaciente;
}

interface ListaPacientesPageProps {
  onNuevoPaciente?: () => void;
  onAbrirExpediente?: (folio: string) => void;
}

const PACIENTES_EJEMPLO: PacienteItem[] = [
  {
    folio: 'EXP-2026-0142',
    nombre: 'María Fernanda López Ruiz',
    iniciales: 'ML',
    edad: 35,
    ultimaVisita: '16/11/2026',
    diasDesdeUltimaVisita: 16,
    proximaCita: '26/11/2026',
    estado: 'Revaloración pendiente',
  },
  {
    folio: 'EXP-2026-0139',
    nombre: 'José Antonio Ramírez',
    iniciales: 'JR',
    edad: 52,
    ultimaVisita: '14/11/2026',
    diasDesdeUltimaVisita: 18,
    proximaCita: '25/11/2026',
    estado: 'En tratamiento',
  },
  {
    folio: 'EXP-2026-0137',
    nombre: 'Ana Sofía Beltrán',
    iniciales: 'AB',
    edad: 28,
    ultimaVisita: '12/11/2026',
    diasDesdeUltimaVisita: 20,
    proximaCita: '27/11/2026',
    estado: 'Revaloración pendiente',
  },
  {
    folio: 'EXP-2026-0131',
    nombre: 'Daniela Ochoa Félix',
    iniciales: 'DO',
    edad: 41,
    ultimaVisita: '03/11/2026',
    diasDesdeUltimaVisita: 29,
    proximaCita: null,
    estado: 'Activo',
  },
  {
    folio: 'EXP-2026-0124',
    nombre: 'Ricardo Inzunza',
    iniciales: 'RI',
    edad: 63,
    ultimaVisita: '28/10/2026',
    diasDesdeUltimaVisita: 35,
    proximaCita: '02/12/2026',
    estado: 'En tratamiento',
  },
  {
    folio: 'EXP-2026-0098',
    nombre: 'Luis Carlos Meza',
    iniciales: 'LM',
    edad: 47,
    ultimaVisita: '21/09/2026',
    diasDesdeUltimaVisita: 72,
    proximaCita: null,
    estado: 'Alta',
  },
];

const ESTADOS_BADGE: Record<EstadoPaciente, string> = {
  'Revaloración pendiente': 'bg-aviso-bg text-aviso',
  'En tratamiento': 'bg-azul-100 text-azul-700',
  Activo: 'bg-exito-bg text-exito',
  Alta: 'bg-gris-100 text-gris-700',
};

const PILDORAS_MOVIL: Array<{ label: string; valor: string }> = [
  { label: 'Todos', valor: 'Todos' },
  { label: 'Revaloración', valor: 'Revaloración pendiente' },
  { label: 'En tratamiento', valor: 'En tratamiento' },
];

export function ListaPacientesPage({
  onNuevoPaciente,
  onAbrirExpediente,
}: ListaPacientesPageProps) {
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState<string>('Todos');
  const [ultimaVisitaFiltro, setUltimaVisitaFiltro] = useState<string>('todos');
  const [pagina, setPagina] = useState<number>(1);

  const totalExpedientes = 128;

  const handleNuevo = () => {
    if (onNuevoPaciente) {
      onNuevoPaciente();
      return;
    }
    navigate('/pacientes/nuevo');
  };

  const handleAbrir = (folio: string) => {
    if (onAbrirExpediente) {
      onAbrirExpediente(folio);
      return;
    }
    navigate(`/pacientes/${folio}`);
  };

  const pacientesFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();

    return PACIENTES_EJEMPLO.filter((paciente) => {
      const coincideTexto =
        !termino ||
        paciente.nombre.toLowerCase().includes(termino) ||
        paciente.folio.toLowerCase().includes(termino);

      const coincideEstado =
        estadoFiltro === 'Todos' || paciente.estado === estadoFiltro;

      const coincideFecha =
        ultimaVisitaFiltro === 'todos' ||
        (ultimaVisitaFiltro === '30' && paciente.diasDesdeUltimaVisita <= 30) ||
        (ultimaVisitaFiltro === '90' && paciente.diasDesdeUltimaVisita <= 90);

      return coincideTexto && coincideEstado && coincideFecha;
    });
  }, [busqueda, estadoFiltro, ultimaVisitaFiltro]);

  

  return (
    <section className="w-full max-w-[1200px] mx-auto space-y-4 sm:space-y-5 font-sans text-gris-900">
      {/* Cabecera: Título, contador y botón principal */}
      <header className="flex items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-gris-900 leading-tight">
            Pacientes
          </h1>
          <p className="text-xs sm:text-sm text-gris-500 mt-0.5">
            <span>{totalExpedientes} expedientes</span>
            <span className="hidden sm:inline"> · ordenados por folio</span>
          </p>
        </div>

        {/* Botón móvil (+ Nuevo) y botón escritorio (+ Nuevo paciente) */}
        <button
          type="button"
          onClick={handleNuevo}
          className="inline-flex items-center gap-1.5 rounded-sm bg-azul-600 px-3.5 py-2 text-xs sm:text-sm font-medium text-blanco hover:bg-azul-700 transition-colors cursor-pointer shrink-0"
        >
          <span aria-hidden="true" className="text-base leading-none">
            +
          </span>
          <span className="sm:hidden">Nuevo</span>
          <span className="hidden sm:inline">Nuevo paciente</span>
        </button>
      </header>

      {/* Banner de aviso: Revaloraciones de la semana */}
      <div
        role="status"
        className="flex items-start gap-3 rounded-md bg-aviso-bg px-3.5 py-3 sm:px-4 sm:py-3.5 text-aviso"
      >
        <span
          aria-hidden="true"
          className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-aviso text-blanco text-xs font-bold"
        >
          !
        </span>
        <div className="text-xs sm:text-sm leading-snug">
          <p className="font-semibold text-gris-900">
            <span className="sm:hidden">3 revaloraciones esta semana</span>
            <span className="hidden sm:inline">
              3 pacientes con revaloración esta semana
            </span>
          </p>
          <p className="text-aviso mt-0.5">
            <span className="sm:hidden">Citas antes del viernes 27 nov.</span>
            <span className="hidden sm:inline">
              María Fernanda López, José Antonio Ramírez y Ana Sofía Beltrán
              tienen cita antes del viernes 27 nov.
            </span>
          </p>
        </div>
      </div>

      {/* Barra de búsqueda y filtros */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Buscador */}
          <div className="sm:col-span-6">
            <label
              htmlFor="buscar-paciente"
              className="block text-xs font-semibold text-gris-700 mb-1"
            >
              Buscar paciente
            </label>
            <input
              id="buscar-paciente"
              type="search"
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value);
                setPagina(1);
              }}
              placeholder="Nombre o folio..."
              className="w-full rounded-sm border border-gris-300 bg-blanco px-3 py-2 text-sm text-gris-900 placeholder:text-gris-500 focus:border-azul-600 focus:outline-none"
            />
          </div>

          {/* Selector Estado (Tablet y Escritorio) */}
          <div className="hidden sm:block sm:col-span-3">
            <label
              htmlFor="filtro-estado"
              className="block text-xs font-semibold text-gris-700 mb-1"
            >
              Estado
            </label>
            <select
              id="filtro-estado"
              value={estadoFiltro}
              onChange={(e) => {
                setEstadoFiltro(e.target.value);
                setPagina(1);
              }}
              className="w-full rounded-sm border border-gris-300 bg-blanco px-3 py-2 text-sm text-gris-900 focus:border-azul-600 focus:outline-none"
            >
              <option value="Todos">Todos</option>
              <option value="Revaloración pendiente">
                Revaloración pendiente
              </option>
              <option value="En tratamiento">En tratamiento</option>
              <option value="Activo">Activo</option>
              <option value="Alta">Alta</option>
            </select>
          </div>

          {/* Selector Última visita (Tablet y Escritorio) */}
          <div className="hidden sm:block sm:col-span-3">
            <label
              htmlFor="filtro-ultima-visita"
              className="block text-xs font-semibold text-gris-700 mb-1"
            >
              Última visita
            </label>
            <select
              id="filtro-ultima-visita"
              value={ultimaVisitaFiltro}
              onChange={(e) => {
                setUltimaVisitaFiltro(e.target.value);
                setPagina(1);
              }}
              className="w-full rounded-sm border border-gris-300 bg-blanco px-3 py-2 text-sm text-gris-900 focus:border-azul-600 focus:outline-none"
            >
              <option value="todos">Últimos 30 días</option>
              <option value="30">Últimos 30 días (estricto)</option>
              <option value="90">Últimos 90 días</option>
            </select>
          </div>
        </div>

        {/* Píldoras rápidas de filtro (solo Celular < 640px) */}
        <div
          role="group"
          aria-label="Filtrar por estado"
          className="flex sm:hidden items-center gap-2 overflow-x-auto pb-1"
        >
          {PILDORAS_MOVIL.map((pill) => {
            const activo = estadoFiltro === pill.valor;
            return (
              <button
                key={pill.valor}
                type="button"
                onClick={() => {
                  setEstadoFiltro(pill.valor);
                  setPagina(1);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  activo
                    ? 'bg-azul-600 text-blanco'
                    : 'bg-blanco border border-gris-300 text-gris-700 hover:bg-gris-50'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* VISTA MÓVIL Y TABLET VERTICAL (< 768px): Lista de tarjetas */}
      <div className="md:hidden space-y-2.5">
        {pacientesFiltrados.length === 0 ? (
          <div className="rounded-md border border-gris-100 bg-blanco p-6 text-center text-sm text-gris-500">
            No se encontraron pacientes con los filtros seleccionados.
          </div>
        ) : (
          pacientesFiltrados.map((paciente) => (
            <button
              key={paciente.folio}
              type="button"
              onClick={() => handleAbrir(paciente.folio)}
              className="w-full text-left flex items-center justify-between gap-3 rounded-md border border-gris-100 bg-blanco p-3.5 hover:border-azul-300 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                {/* Avatar circular rosa */}
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rosa-100 text-rosa-700 text-xs font-bold">
                  {paciente.iniciales}
                </div>

                {/* Datos principales */}
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gris-900 truncate">
                    {paciente.nombre}
                  </p>
                  <p className="font-mono text-xs text-gris-500 mt-0.5">
                    {paciente.folio} · {paciente.edad} años
                  </p>
                  <div className="mt-1.5">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        ESTADOS_BADGE[paciente.estado]
                      }`}
                    >
                      {paciente.estado}
                    </span>
                  </div>
                </div>
              </div>

              {/* Chevron derecha */}
              <svg
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-gris-500"
              >
                <path
                  d="M7.5 5L12.5 10L7.5 15"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          ))
        )}
      </div>

      {/* VISTA TABLET HORIZONTAL Y ESCRITORIO (>= 768px): Tabla estructurada */}
      <div className="hidden md:block rounded-md border border-gris-100 bg-blanco overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gris-100 bg-gris-50 text-[11px] font-semibold uppercase tracking-wider text-gris-500">
                <th className="py-3 px-4">Folio</th>
                <th className="py-3 px-4">Paciente</th>
                <th className="hidden lg:table-cell py-3 px-4">Edad</th>
                <th className="hidden lg:table-cell py-3 px-4">
                  Última visita
                </th>
                <th className="py-3 px-4">Próxima cita</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-right">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gris-100 text-sm">
              {pacientesFiltrados.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-8 px-4 text-center text-sm text-gris-500"
                  >
                    No se encontraron pacientes con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                pacientesFiltrados.map((paciente) => (
                  <tr
                    key={paciente.folio}
                    onClick={() => handleAbrir(paciente.folio)}
                    className="hover:bg-gris-50 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-4 font-mono text-xs text-gris-700 whitespace-nowrap">
                      {paciente.folio}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-gris-900 whitespace-nowrap">
                      {paciente.nombre}
                    </td>
                    <td className="hidden lg:table-cell py-3.5 px-4 text-gris-700">
                      {paciente.edad}
                    </td>
                    <td className="hidden lg:table-cell py-3.5 px-4 font-mono text-xs text-gris-700 whitespace-nowrap">
                      {paciente.ultimaVisita}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-gris-700 whitespace-nowrap">
                      {paciente.proximaCita ?? '—'}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          ESTADOS_BADGE[paciente.estado]
                        }`}
                      >
                        {paciente.estado}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {/* Texto "Abrir" en Escritorio 1440 */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAbrir(paciente.folio);
                        }}
                        className="hidden lg:inline text-xs font-semibold text-azul-600 hover:text-azul-700 cursor-pointer"
                      >
                        Abrir
                      </button>
                      {/* Chevron ">" en Tablet Horizontal */}
                      <span
                        aria-hidden="true"
                        className="lg:hidden text-azul-600 font-semibold"
                      >
                        &rsaquo;
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pie de tabla y paginación */}
        <div className="flex items-center justify-between border-t border-gris-100 px-4 py-3 text-xs text-gris-500">
          <p>
            Mostrando {pacientesFiltrados.length} de {totalExpedientes} · Datos
            de ejemplo
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagina <= 1}
              onClick={() => setPagina((prev) => Math.max(1, prev - 1))}
              className="rounded-sm border border-gris-300 bg-blanco px-3 py-1.5 font-medium text-gris-700 hover:bg-gris-50 disabled:opacity-50 transition-colors cursor-pointer"
            >
              Anterior
            </button>
            <button
              type="button"
              onClick={() => setPagina((prev) => prev + 1)}
              className="rounded-sm border border-gris-300 bg-blanco px-3 py-1.5 font-medium text-gris-700 hover:bg-gris-50 transition-colors cursor-pointer"
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ListaPacientesPage;