import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import '@/styles/global.css';
import '@/styles/tailwind.css';
import '@/styles/tokens.css';

interface RegistroFormData {
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  cedulaProfesional: string;
  curp: string;
  institucionEducativa: string;
  rfc: string;
}

interface AlertState {
  visible: boolean;
  titulo: string;
  mensaje: string;
}

interface RegistroPageProps {
  onSalir?: () => void;
  onSuccess?: (data: RegistroFormData) => void;
}

export const RegistroPage: React.FC<RegistroPageProps> = ({
  onSalir,
  onSuccess,
}) => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState<RegistroFormData>({
    nombres: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    cedulaProfesional: '',
    curp: '',
    institucionEducativa: '',
    rfc: '',
  });

  const [alerta, setAlerta] = useState<AlertState>({
    visible: false,
    titulo: 'Error de validación',
    mensaje: 'Verifica que todos los campos obligatorios estén completos.',
  });

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const formattedValue =
      name === 'curp' || name === 'rfc' ? value.toUpperCase() : value;

    setFormData((prev) => ({
      ...prev,
      [name]: formattedValue,
    }));

    if (alerta.visible) {
      setAlerta((prev) => ({ ...prev, visible: false }));
    }
  };

  const validarFormulario = (): boolean => {
    if (
      !formData.nombres.trim() ||
      !formData.apellidoPaterno.trim() ||
      !formData.apellidoMaterno.trim() ||
      !formData.cedulaProfesional.trim() ||
      !formData.curp.trim() ||
      !formData.institucionEducativa.trim() ||
      !formData.rfc.trim()
    ) {
      setAlerta({
        visible: true,
        titulo: 'Campos incompletos',
        mensaje: 'Por favor completa todos los campos requeridos para continuar.',
      });
      return false;
    }

    if (formData.curp.trim().length !== 18) {
      setAlerta({
        visible: true,
        titulo: 'CURP inválida',
        mensaje: 'La CURP debe contener exactamente 18 caracteres.',
      });
      return false;
    }

    if (formData.rfc.trim().length < 12 || formData.rfc.trim().length > 13) {
      setAlerta({
        visible: true,
        titulo: 'RFC inválido',
        mensaje: 'El RFC debe contener 12 o 13 caracteres.',
      });
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validarFormulario()) return;

    setIsSubmitting(true);
    try {
      if (onSuccess) {
        onSuccess(formData);
        return;
      }
      navigate('/');
    } catch {
      setAlerta({
        visible: true,
        titulo: 'Error al registrar',
        mensaje: 'No se pudo crear la cuenta. Inténtalo de nuevo más tarde.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSalir = () => {
    if (onSalir) {
      onSalir();
      return;
    }
    navigate('/login');
  };

  return (
    <div className="min-h-screen w-full bg-gris-50 flex flex-col items-center justify-start sm:justify-center sm:p-6 font-sans text-gris-900">
      <div className="w-full sm:max-w-[540px] bg-blanco sm:rounded-lg sm:border sm:border-gris-100 overflow-hidden min-h-screen sm:min-h-0 flex flex-col">
        {/* Cabecera SKINMED */}
        <div className="sm:p-3 sm:pb-0">
          <header className="w-full bg-gris-700 py-3.5 px-4 flex items-center justify-center sm:rounded-sm">
            <span className="font-display text-blanco font-bold tracking-wider text-sm sm:text-base select-none">
              SKIN<span className="text-rosa-500">MED</span>
            </span>
          </header>
        </div>

        {/* Formulario */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex-1 flex flex-col justify-between p-5 sm:p-6 space-y-4"
        >
          <div className="space-y-4">
            {/* Nombre(s) */}
            <div>
              <label
                htmlFor="nombres"
                className="block text-xs font-semibold text-gris-900 mb-1"
              >
                Nombre(s)
              </label>
              <input
                id="nombres"
                name="nombres"
                type="text"
                value={formData.nombres}
                onChange={handleChange}
                placeholder="María Fernanda"
                className="w-full rounded-sm border border-gris-300 bg-blanco px-3 py-2 text-xs text-gris-900 placeholder:text-gris-500 focus:border-azul-600 focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-gris-500">Texto de ayuda</p>
            </div>

            {/* Apellido Paterno y Materno */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label
                  htmlFor="apellidoPaterno"
                  className="block text-xs font-semibold text-gris-900 mb-1"
                >
                  Apellido Paterno
                </label>
                <input
                  id="apellidoPaterno"
                  name="apellidoPaterno"
                  type="text"
                  value={formData.apellidoPaterno}
                  onChange={handleChange}
                  placeholder="López"
                  className="w-full rounded-sm border border-gris-300 bg-blanco px-3 py-2 text-xs text-gris-900 placeholder:text-gris-500 focus:border-azul-600 focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-gris-500">Texto de ayuda</p>
              </div>

              <div>
                <label
                  htmlFor="apellidoMaterno"
                  className="block text-xs font-semibold text-gris-900 mb-1"
                >
                  Apellido Materno
                </label>
                <input
                  id="apellidoMaterno"
                  name="apellidoMaterno"
                  type="text"
                  value={formData.apellidoMaterno}
                  onChange={handleChange}
                  placeholder="Ruiz"
                  className="w-full rounded-sm border border-gris-300 bg-blanco px-3 py-2 text-xs text-gris-900 placeholder:text-gris-500 focus:border-azul-600 focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-gris-500">Texto de ayuda</p>
              </div>
            </div>

            {/* Cédula Profesional y CURP */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label
                  htmlFor="cedulaProfesional"
                  className="block text-xs font-semibold text-gris-900 mb-1"
                >
                  Cédula Profesional
                </label>
                <input
                  id="cedulaProfesional"
                  name="cedulaProfesional"
                  type="text"
                  inputMode="numeric"
                  value={formData.cedulaProfesional}
                  onChange={handleChange}
                  placeholder="1991558"
                  className="w-full rounded-sm border border-gris-300 bg-blanco px-3 py-2 text-xs text-gris-900 placeholder:text-gris-500 focus:border-azul-600 focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-gris-500">Texto de ayuda</p>
              </div>

              <div>
                <label
                  htmlFor="curp"
                  className="block text-xs font-semibold text-gris-900 mb-1"
                >
                  CURP
                </label>
                <input
                  id="curp"
                  name="curp"
                  type="text"
                  maxLength={18}
                  value={formData.curp}
                  onChange={handleChange}
                  placeholder="XXXX000000XXXXXX00"
                  className="w-full rounded-sm border border-gris-300 bg-blanco px-3 py-2 font-mono text-xs text-gris-900 placeholder:text-gris-500 uppercase focus:border-azul-600 focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-gris-500">Texto de ayuda</p>
              </div>
            </div>

            {/* INSTITUCIÓN EDUCATIVA */}
            <div>
              <label
                htmlFor="institucionEducativa"
                className="block text-[11px] font-bold uppercase tracking-wide text-rosa-700 mb-1"
              >
                INSTITUCIÓN EDUCATIVA
              </label>
              <input
                id="institucionEducativa"
                name="institucionEducativa"
                type="text"
                value={formData.institucionEducativa}
                onChange={handleChange}
                placeholder="Universidad o institución de egreso"
                className="w-full rounded-sm border border-gris-300 bg-blanco px-3 py-2 text-xs text-gris-900 placeholder:text-gris-500 focus:border-rosa-700 focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-gris-500">Texto de ayuda</p>
            </div>

            {/* RFC */}
            <div>
              <label
                htmlFor="rfc"
                className="block text-xs font-semibold text-gris-900 mb-1"
              >
                RFC
              </label>
              <input
                id="rfc"
                name="rfc"
                type="text"
                maxLength={13}
                value={formData.rfc}
                onChange={handleChange}
                placeholder="XXXX000000XXX"
                className="w-full rounded-sm border border-gris-300 bg-blanco px-3 py-2 font-mono text-xs text-gris-900 placeholder:text-gris-500 uppercase focus:border-azul-600 focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-gris-500">Texto de ayuda</p>
            </div>

            {/* Banner de alerta / error */}
            {alerta.visible && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-sm border-l-4 border-error bg-error-bg px-3.5 py-2.5 text-left"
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

          {/* Botonera inferior */}
          <div className="pt-3 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={handleSalir}
              className="min-w-[96px] rounded-sm border border-azul-600 bg-blanco px-5 py-2 text-xs font-medium text-azul-600 hover:bg-azul-50 transition-colors cursor-pointer"
            >
              Salir
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="min-w-[110px] rounded-sm bg-azul-600 px-5 py-2 text-xs font-medium text-blanco hover:bg-azul-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isSubmitting ? 'Registrando...' : 'Registrarse'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegistroPage;