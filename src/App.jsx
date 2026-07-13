import { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";
import Dashboard from "./Dashboard.jsx";

const API_USUARIOS =
  "http://173.255.215.232:3001/usuarios";

const API_LOGIN =
  "http://173.255.215.232:3001/login";

const loginInicial = {
  correo: "",
  password: ""
};

const registroInicial = {
  nombre: "",
  apellido: "",
  correo: "",
  telefono: "",
  password: ""
};

function App() {
  const [sesionActiva, setSesionActiva] =
    useState(
      localStorage.getItem("sesionReact") ===
        "activa"
    );

  const [mostrarRegistro, setMostrarRegistro] =
    useState(false);

  const [loginForm, setLoginForm] =
    useState(loginInicial);

  const [registroForm, setRegistroForm] =
    useState(registroInicial);

  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [procesando, setProcesando] =
    useState(false);

  function cambiarLogin(evento) {
    const { name, value } = evento.target;

    setLoginForm((formularioActual) => ({
      ...formularioActual,
      [name]: value
    }));
  }

  function cambiarRegistro(evento) {
    const { name, value } = evento.target;

    setRegistroForm((formularioActual) => ({
      ...formularioActual,
      [name]: value
    }));
  }

  async function obtenerJson(respuesta) {
    const texto = await respuesta.text();

    if (!texto) {
      return {};
    }

    try {
      return JSON.parse(texto);
    } catch {
      return {
        mensaje: texto
      };
    }
  }

  async function iniciarSesion(evento) {
    evento.preventDefault();

    try {
      setProcesando(true);
      setError("");
      setMensaje("");

      const respuesta = await fetch(API_LOGIN, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(loginForm)
      });

      const resultado = await obtenerJson(respuesta);

      if (!respuesta.ok) {
        throw new Error(
          resultado.mensaje ||
            resultado.error ||
            "Correo o contraseña incorrectos"
        );
      }

      localStorage.setItem(
        "sesionReact",
        "activa"
      );

      localStorage.setItem(
        "usuarioReact",
        resultado.usuario?.nombre || "Usuario"
      );

      setLoginForm(loginInicial);
      setSesionActiva(true);
    } catch (errorPeticion) {
      console.error(errorPeticion);
      setError(errorPeticion.message);
    } finally {
      setProcesando(false);
    }
  }

  async function crearCuenta(evento) {
    evento.preventDefault();

    try {
      setProcesando(true);
      setError("");
      setMensaje("");

      const respuesta = await fetch(
        API_USUARIOS,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(registroForm)
        }
      );

      const resultado = await obtenerJson(respuesta);

      if (!respuesta.ok) {
        throw new Error(
          resultado.error ||
            resultado.mensaje ||
            "No se pudo crear la cuenta"
        );
      }

      setRegistroForm(registroInicial);
      setMostrarRegistro(false);

      setMensaje(
        "Cuenta creada correctamente. Ahora inicia sesión."
      );
    } catch (errorPeticion) {
      console.error(errorPeticion);

      const texto =
        errorPeticion.message.toLowerCase();

      if (
        texto.includes("duplicate") ||
        texto.includes("unique")
      ) {
        setError(
          "Ese correo ya se encuentra registrado."
        );
      } else {
        setError(errorPeticion.message);
      }
    } finally {
      setProcesando(false);
    }
  }

  function cerrarSesion() {
    localStorage.removeItem("sesionReact");
    localStorage.removeItem("usuarioReact");

    setSesionActiva(false);
    setMostrarRegistro(false);
    setLoginForm(loginInicial);
    setMensaje("");
    setError("");
  }

  function abrirRegistro() {
    setMostrarRegistro(true);
    setMensaje("");
    setError("");
  }

  function abrirLogin() {
    setMostrarRegistro(false);
    setMensaje("");
    setError("");
  }

  if (sesionActiva) {
    return (
      <Dashboard onCerrarSesion={cerrarSesion} />
    );
  }

  return (
    <main className="auth-page">
      <div className="auth-decoration auth-circle-one" />
      <div className="auth-decoration auth-circle-two" />

      <section className="auth-card shadow-lg">
        <div className="text-center mb-4">
          <div className="auth-icon">📚</div>

          <h1 className="auth-title">
            Biblioteca Virtual
          </h1>

          <p className="text-muted">
            {mostrarRegistro
              ? "Crea una cuenta para entrar al sistema"
              : "Inicia sesión para continuar"}
          </p>
        </div>

        {mensaje && (
          <div className="alert alert-success">
            {mensaje}
          </div>
        )}

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {!mostrarRegistro ? (
          <form onSubmit={iniciarSesion}>
            <div className="mb-3">
              <label
                htmlFor="correoLogin"
                className="form-label"
              >
                Correo electrónico
              </label>

              <input
                id="correoLogin"
                type="email"
                name="correo"
                className="form-control"
                placeholder="correo@ejemplo.com"
                value={loginForm.correo}
                onChange={cambiarLogin}
                required
              />
            </div>

            <div className="mb-4">
              <label
                htmlFor="passwordLogin"
                className="form-label"
              >
                Contraseña
              </label>

              <input
                id="passwordLogin"
                type="password"
                name="password"
                className="form-control"
                placeholder="Escribe tu contraseña"
                value={loginForm.password}
                onChange={cambiarLogin}
                required
              />
            </div>

            <button
              type="submit"
              className="btn boton-rosa w-100"
              disabled={procesando}
            >
              {procesando
                ? "Ingresando..."
                : "Iniciar sesión"}
            </button>

            <p className="text-center mt-4 mb-0">
              ¿No tienes cuenta?{" "}
              <button
                type="button"
                className="auth-link"
                onClick={abrirRegistro}
              >
                Crear cuenta
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={crearCuenta}>
            <div className="row g-3">
              <div className="col-md-6">
                <label
                  htmlFor="nombreRegistro"
                  className="form-label"
                >
                  Nombre
                </label>

                <input
                  id="nombreRegistro"
                  type="text"
                  name="nombre"
                  className="form-control"
                  placeholder="Nombre"
                  value={registroForm.nombre}
                  onChange={cambiarRegistro}
                  required
                />
              </div>

              <div className="col-md-6">
                <label
                  htmlFor="apellidoRegistro"
                  className="form-label"
                >
                  Apellido
                </label>

                <input
                  id="apellidoRegistro"
                  type="text"
                  name="apellido"
                  className="form-control"
                  placeholder="Apellido"
                  value={registroForm.apellido}
                  onChange={cambiarRegistro}
                  required
                />
              </div>

              <div className="col-12">
                <label
                  htmlFor="correoRegistro"
                  className="form-label"
                >
                  Correo electrónico
                </label>

                <input
                  id="correoRegistro"
                  type="email"
                  name="correo"
                  className="form-control"
                  placeholder="correo@ejemplo.com"
                  value={registroForm.correo}
                  onChange={cambiarRegistro}
                  required
                />
              </div>

              <div className="col-12">
                <label
                  htmlFor="telefonoRegistro"
                  className="form-label"
                >
                  Teléfono
                </label>

                <input
                  id="telefonoRegistro"
                  type="text"
                  name="telefono"
                  className="form-control"
                  placeholder="Teléfono"
                  value={registroForm.telefono}
                  onChange={cambiarRegistro}
                />
              </div>

              <div className="col-12">
                <label
                  htmlFor="passwordRegistro"
                  className="form-label"
                >
                  Contraseña
                </label>

                <input
                  id="passwordRegistro"
                  type="password"
                  name="password"
                  className="form-control"
                  placeholder="Mínimo 6 caracteres"
                  value={registroForm.password}
                  onChange={cambiarRegistro}
                  minLength="6"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn boton-rosa w-100 mt-4"
              disabled={procesando}
            >
              {procesando
                ? "Creando cuenta..."
                : "Crear cuenta"}
            </button>

            <p className="text-center mt-4 mb-0">
              ¿Ya tienes cuenta?{" "}
              <button
                type="button"
                className="auth-link"
                onClick={abrirLogin}
              >
                Iniciar sesión
              </button>
            </p>
          </form>
        )}
      </section>
    </main>
  );
}

export default App;
