import { useState } from 'react';
import { useNavigate } from 'react-router';
import '@/styles/global.css';
import '@/styles/tailwind.css';
import '@/styles/tokens.css';

export type SexoPaciente = 'Femenino' | 'Masculino' | '';

export interface AltaPacienteFormData {
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  fechaNacimiento: string;
  sexo: SexoPaciente;
  estadoCivil: string;
  telefonoCelular: string;
  correoElectronico: string;
  ocupacion: string;
  domicilio: string;
  contactoEmergencia: string;
}

interface AlertaState {
  visible: boolean;
  titulo: string;
  mensaje: string;
}

interface AltaPacientePageProps {
  onSalir?: () => void;
  onSiguiente?: (nuevoId: string, data: AltaPacienteFormData) => void;
}

export function AltaPacientePage({
  onSalir,
  onSiguiente,
}: AltaPacientePageProps) {
  const navigate = useNavigate();

  const [formData, setFormData] = useState<AltaPacienteFormData>({
    nombres: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    fechaNacimiento: '',
    sexo: 'Femenino',
    estadoCivil: 'Soltera(o)',
    telefonoCelular: '',
    correoElectronico: '',
    ocupacion: '',
    domicilio: '',
    contactoEmergencia: '',
  });

  const [alerta, setAlerta] = useState<AlertaState>({
    visible: false,
    titulo: 'Campos obligatorios incompletos',
    mensaje: 'Por favor completa los campos marcados con * antes de continuar.',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (alerta.visible) {
      setAlerta((prev) => ({ ...prev, visible: false }));
    }
  };

  const handleSeleccionarSexo = (sexo: SexoPaciente) => {
    setFormData((prev) => ({ ...prev, sexo }));
    if (alerta.visible) {
      setAlerta((prev) => ({ ...prev, visible: false }));
    }
  };

  const validarFormulario = (): boolean => {
    if (
      !formData.nombres.trim() ||
      !formData.apellidoPaterno.trim() ||
      !formData.fechaNacimiento.trim() ||
      !formData.sexo ||
      !formData.telefonoCelular.trim() ||
      !formData.contactoEmergencia.trim()
    ) {
      setAlerta({
        visible: true,
        titulo: 'Faltan datos obligatorios',
        mensaje:
          'Revisa que Nombre(s), Apellido paterno, Fecha de nacimiento, Sexo, Teléfono celular y Contacto de emergencia estén completos.',
      });
      return false;
    }

    if (
      formData.correoElectronico.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.correoElectronico.trim())
    ) {
      setAlerta({
        visible: true,
        titulo: 'Correo electrónico inválido',
        mensaje: 'Ingresa un formato de correo válido (ej. nombre@correo.com).',
      });
      return false;
    }

    return true;
  };

  const handleSalir = () => {
    if (onSalir) {
      onSalir();
      return;
    }
    navigate('/pacientes');
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validarFormulario()) return;

    // Folio temporal simulado hasta conectar con la API
    const nuevoFolio = 'EXP-2026-0143';

    if (onSiguiente) {
      onSiguiente(nuevoFolio, formData);
      return;
    }

    navigate(`/pacientes/${nuevoFolio}/historia-clinica`, {
      state: { paciente: formData },
    });
  };

  return (
    <section className="w-full max-w-[1120px] mx-auto space-y-4 font-sans text-gris-900">
      {/* Cabecera de página */}
      <header>
        <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-gris-900 leading-tight">
          Alta de Paciente
        </h1>
        <p className="text-xs sm:text-sm text-gris-500 mt-1">
          <span className="sm:hidden block">Completa lo que falta.</span>
          <span className="hidden sm:inline">
            Revisa tu nombre y completa lo que falta.{' '}
          </span>
          Los campos con * son obligatorios.
        </p>
      </header>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Tarjeta principal del formulario */}
        <div className="rounded-md border border-gris-100 bg-blanco p-4 sm:p-6 space-y-5">
          {/* Grid responsivo: 2 cols en móvil, 6 cols en tablet/escritorio */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-x-4 gap-y-4">
            {/* 1. Nombre(s) * */}
            <div className="col-span-2 sm:col-span-2 order-1">
              <label
                htmlFor="nombres"
                className="block text-xs font-semibold text-gris-900 mb-1"
              >
                Nombre(s) *
              </label>
              <input
                id="nombres"
                name="nombres"
                type="text"
                value={formData.nombres}
                onChange={handleChange}
                placeholder="María Fernanda"
                className="w-full rounded-sm border border-gris-300 bg-blanco px-3 py-2 text-xs sm:text-sm text-gris-900 placeholder:text-gris-500 focus:border-azul-600 focus:outline-none"
              />
            </div>

            {/* 2. Apellido paterno * */}
            <div className="col-span-1 sm:col-span-2 order-2">
              <label
                htmlFor="apellidoPaterno"
                className="block text-xs font-semibold text-gris-900 mb-1"
              >
                Apellido paterno *
              </label>
              <input
                id="apellidoPaterno"
                name="apellidoPaterno"
                type="text"
                value={formData.apellidoPaterno}
                onChange={handleChange}
                placeholder="López"
                className="w-full rounded-sm border border-gris-300 bg-blanco px-3 py-2 text-xs sm:text-sm text-gris-900 placeholder:text-gris-500 focus:border-azul-600 focus:outline-none"
              />
            </div>

            {/* 3. Apellido materno */}
            <div className="col-span-1 sm:col-span-2 order-3">
              <label
                htmlFor="apellidoMaterno"
                className="block text-xs font-semibold text-gris-900 mb-1"
              >
                Apellido materno
              </label>
              <input
                id="apellidoMaterno"
                name="apellidoMaterno"
                type="text"
                value={formData.apellidoMaterno}
                onChange={handleChange}
                placeholder="Ruiz"
                className="w-full rounded-sm border border-gris-300 bg-blanco px-3 py-2 text-xs sm:text-sm text-gris-900 placeholder:text-gris-500 focus:border-azul-600 focus:outline-none"
              />
            </div>

            {/* 4. Fecha de nacimiento * */}
            <div className="col-span-2 sm:col-span-2 order-6 sm:order-4">
              <label
                htmlFor="fechaNacimiento"
                className="block text-xs font-semibold text-gris-900 mb-1"
              >
                Fecha de nacimiento *
              </label>
              <input
                id="fechaNacimiento"
                name="fechaNacimiento"
                type="date"
                value={formData.fechaNacimiento}
                onChange={handleChange}
                className="w-full rounded-sm border border-gris-300 bg-blanco px-3 py-2 text-xs sm:text-sm text-gris-900 focus:border-azul-600 focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-gris-500">Texto de ayuda</p>
            </div>

            {/* 5. SEXO * (píldoras interactivas) */}
            <div className="col-span-1 sm:col-span-2 order-4 sm:order-5">
              <span className="block text-xs font-semibold uppercase tracking-wide text-gris-900 mb-1.5">
                SEXO *
              </span>
              <div
                role="group"
                aria-label="Sexo del paciente"
                className="flex flex-wrap items-center gap-2"
              >
                <button
                  type="button"
                  onClick={() => handleSeleccionarSexo('Femenino')}
                  aria-pressed={formData.sexo === 'Femenino'}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    formData.sexo === 'Femenino'
                      ? 'border border-azul-600 bg-azul-50 text-azul-700'
                      : 'border border-gris-300 bg-blanco text-gris-700 hover:bg-gris-50'
                  }`}
                >
                  {formData.sexo === 'Femenino' && (
                    <span aria-hidden="true" className="text-[11px] font-bold">
                      ✓
                    </span>
                  )}
                  <span>Femenino</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSeleccionarSexo('Masculino')}
                  aria-pressed={formData.sexo === 'Masculino'}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    formData.sexo === 'Masculino'
                      ? 'border border-azul-600 bg-azul-50 text-azul-700'
                      : 'border border-gris-300 bg-blanco text-gris-700 hover:bg-gris-50'
                  }`}
                >
                  {formData.sexo === 'Masculino' && (
                    <span aria-hidden="true" className="text-[11px] font-bold">
                      ✓
                    </span>
                  )}
                  <span>Masculino</span>
                </button>
              </div>
            </div>

            {/* 6. Estado civil */}
            <div className="col-span-1 sm:col-span-2 order-5 sm:order-6">
              <label
                htmlFor="estadoCivil"
                className="block text-xs font-semibold text-gris-900 mb-1"
              >
                Estado civil
              </label>
              <select
                id="estadoCivil"
                name="estadoCivil"
                value={formData.estadoCivil}
                onChange={handleChange}
                className="w-full rounded-sm border border-gris-300 bg-blanco px-3 py-2 text-xs sm:text-sm text-gris-900 focus:border-azul-600 focus:outline-none"
              >
                <option value="Soltera(o)">Soltera(o)</option>
                <option value="Casada(o)">Casada(o)</option>
                <option value="Unión libre">Unión libre</option>
                <option value="Divorciada(o)">Divorciada(o)</option>
                <option value="Viuda(o)">Viuda(o)</option>
              </select>
              <p className="mt-1 text-[11px] text-gris-500">Texto de ayuda</p>
            </div>

            {/* 7. Teléfono celular * */}
            <div className="col-span-1 sm:col-span-3 lg:col-span-2 order-7">
              <label
                htmlFor="telefonoCelular"
                className="block text-xs font-semibold text-gris-900 mb-1"
              >
                Teléfono celular *
              </label>
              <input
                id="telefonoCelular"
                name="telefonoCelular"
                type="tel"
                value={formData.telefonoCelular}
                onChange={handleChange}
                placeholder="667 123 4567"
                className="w-full rounded-sm border border-gris-300 bg-blanco px-3 py-2 text-xs sm:text-sm text-gris-900 placeholder:text-gris-500 focus:border-azul-600 focus:outline-none"
              />
            </div>

            {/* 8. Correo electrónico */}
            <div className="col-span-2 sm:col-span-6 lg:col-span-2 order-9 lg:order-8">
              <label
                htmlFor="correoElectronico"
                className="block text-xs font-semibold text-gris-900 mb-1"
              >
                Correo electrónico
              </label>
              <input
                id="correoElectronico"
                name="correoElectronico"
                type="email"
                value={formData.correoElectronico}
                onChange={handleChange}
                placeholder="mafer.lopez@correo.com"
                className="w-full rounded-sm border border-gris-300 bg-blanco px-3 py-2 text-xs sm:text-sm text-gris-900 placeholder:text-gris-500 focus:border-azul-600 focus:outline-none"
              />
            </div>

            {/* 9. Ocupación */}
            <div className="col-span-1 sm:col-span-3 lg:col-span-2 order-8 lg:order-9">
              <label
                htmlFor="ocupacion"
                className="block text-xs font-semibold text-gris-900 mb-1"
              >
                Ocupación
              </label>
              <input
                id="ocupacion"
                name="ocupacion"
                type="text"
                value={formData.ocupacion}
                onChange={handleChange}
                placeholder="Contadora"
                className="w-full rounded-sm border border-gris-300 bg-blanco px-3 py-2 text-xs sm:text-sm text-gris-900 placeholder:text-gris-500 focus:border-azul-600 focus:outline-none"
              />
            </div>

            {/* 10. Domicilio */}
            <div className="col-span-2 sm:col-span-6 lg:col-span-3 order-10">
              <label
                htmlFor="domicilio"
                className="block text-xs font-semibold text-gris-900 mb-1"
              >
                Domicilio
              </label>
              <input
                id="domicilio"
                name="domicilio"
                type="text"
                value={formData.domicilio}
                onChange={handleChange}
                placeholder="Av. Obregón 1234, Col. Centro, Culiacán"
                className="w-full rounded-sm border border-gris-300 bg-blanco px-3 py-2 text-xs sm:text-sm text-gris-900 placeholder:text-gris-500 focus:border-azul-600 focus:outline-none"
              />
            </div>

            {/* 11. Contacto de emergencia * */}
            <div className="col-span-2 sm:col-span-6 lg:col-span-3 order-11">
              <label
                htmlFor="contactoEmergencia"
                className="block text-xs font-semibold text-gris-900 mb-1"
              >
                Contacto de emergencia *
              </label>
              <input
                id="contactoEmergencia"
                name="contactoEmergencia"
                type="text"
                value={formData.contactoEmergencia}
                onChange={handleChange}
                placeholder="Ana Ruiz · 667 765 4321"
                className="w-full rounded-sm border border-gris-300 bg-blanco px-3 py-2 text-xs sm:text-sm text-gris-900 placeholder:text-gris-500 focus:border-azul-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Banner de alerta / error */}
          {alerta.visible && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-sm border-l-4 border-error bg-error-bg px-3.5 py-2.5"
            >
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-error text-blanco">
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  className="h-2.5 w-2.5"
                  aria-hidden="true"
                >
                  <path
                    d="M4.5 4.5L11.5 11.5M11.5 4.5L4.5 11.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <div className="text-xs leading-snug">
                <p className="font-bold text-gris-900">{alerta.titulo}</p>
                <p className="text-error">{alerta.mensaje}</p>
              </div>
            </div>
          )}
        </div>

        {/* Barra inferior de acciones */}
        <div className="rounded-md border border-gris-100 bg-blanco px-4 py-3 sm:px-6 sm:py-3.5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleSalir}
            className="min-w-[96px] rounded-sm border border-azul-600 bg-blanco px-5 py-2 text-xs sm:text-sm font-medium text-azul-600 hover:bg-azul-50 transition-colors cursor-pointer"
          >
            Salir
          </button>

          <button
            type="submit"
            className="min-w-[110px] rounded-sm bg-azul-600 px-5 py-2 text-xs sm:text-sm font-medium text-blanco hover:bg-azul-700 transition-colors cursor-pointer"
          >
            Siguiente
          </button>
        </div>
      </form>
    </section>
  );
}

export default AltaPacientePage;