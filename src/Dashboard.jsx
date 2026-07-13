import { useEffect, useState } from "react";

const API_USUARIOS =
  "http://173.255.215.232:3001/usuarios";

const API_AUTORES =
  "http://173.255.215.232:3002/autores";

const API_LIBROS =
  "http://173.255.215.232:3003/libros";

const usuarioInicial = {
  nombre: "",
  apellido: "",
  correo: "",
  telefono: "",
  password: ""
};

const autorInicial = {
  nombre: "",
  apellido: "",
  pais: ""
};

const libroInicial = {
  titulo: "",
  isbn: "",
  año: "",
  cantidad: "",
  autor_id: ""
};

function Dashboard({ onCerrarSesion }) {
  const [usuarios, setUsuarios] = useState([]);
  const [autores, setAutores] = useState([]);
  const [libros, setLibros] = useState([]);

  const [usuarioForm, setUsuarioForm] =
    useState(usuarioInicial);

  const [autorForm, setAutorForm] =
    useState(autorInicial);

  const [libroForm, setLibroForm] =
    useState(libroInicial);

  const [usuarioEditando, setUsuarioEditando] =
    useState(null);

  const [autorEditando, setAutorEditando] =
    useState(null);

  const [libroEditando, setLibroEditando] =
    useState(null);

  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const nombreUsuario =
    localStorage.getItem("usuarioReact") || "Usuario";

  useEffect(() => {
    cargarTodo();
  }, []);

  function mostrarMensaje(texto) {
    setMensaje(texto);
    setError("");

    setTimeout(() => {
      setMensaje("");
    }, 3500);
  }

  function mostrarError(texto) {
    setError(texto);
    setMensaje("");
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

  async function cargarTodo() {
    try {
      setCargando(true);
      setError("");

      await Promise.all([
        cargarUsuarios(),
        cargarAutores(),
        cargarLibros()
      ]);
    } catch (errorPeticion) {
      console.error(errorPeticion);

      mostrarError(
        "No se pudieron cargar los datos. Revisa que las tres APIs estén encendidas."
      );
    } finally {
      setCargando(false);
    }
  }

  async function cargarUsuarios() {
    const respuesta = await fetch(API_USUARIOS);

    if (!respuesta.ok) {
      throw new Error("Error al consultar usuarios");
    }

    const datos = await respuesta.json();
    setUsuarios(datos);
  }

  async function cargarAutores() {
    const respuesta = await fetch(API_AUTORES);

    if (!respuesta.ok) {
      throw new Error("Error al consultar autores");
    }

    const datos = await respuesta.json();
    setAutores(datos);
  }

  async function cargarLibros() {
    const respuesta = await fetch(API_LIBROS);

    if (!respuesta.ok) {
      throw new Error("Error al consultar libros");
    }

    const datos = await respuesta.json();
    setLibros(datos);
  }

  /* =====================================
     USUARIOS
  ===================================== */

  function cambiarUsuario(evento) {
    const { name, value } = evento.target;

    setUsuarioForm((formularioActual) => ({
      ...formularioActual,
      [name]: value
    }));
  }

  async function guardarUsuario(evento) {
    evento.preventDefault();

    try {
      const estaEditando = usuarioEditando !== null;

      const url = estaEditando
        ? `${API_USUARIOS}/${usuarioEditando}`
        : API_USUARIOS;

      const metodo = estaEditando ? "PUT" : "POST";

      const respuesta = await fetch(url, {
        method: metodo,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(usuarioForm)
      });

      const resultado = await obtenerJson(respuesta);

      if (!respuesta.ok) {
        throw new Error(
          resultado.error ||
            resultado.mensaje ||
            "No se pudo guardar el usuario"
        );
      }

      mostrarMensaje(
        estaEditando
          ? "Usuario actualizado correctamente."
          : "Usuario agregado correctamente."
      );

      cancelarEdicionUsuario();
      await cargarUsuarios();
    } catch (errorPeticion) {
      console.error(errorPeticion);

      const texto = errorPeticion.message.toLowerCase();

      if (
        texto.includes("duplicate") ||
        texto.includes("unique")
      ) {
        mostrarError(
          "Ese correo ya se encuentra registrado."
        );
      } else {
        mostrarError(errorPeticion.message);
      }
    }
  }

  function editarUsuario(usuario) {
    setUsuarioEditando(usuario.id);

    setUsuarioForm({
      nombre: usuario.nombre ?? "",
      apellido: usuario.apellido ?? "",
      correo: usuario.correo ?? "",
      telefono: usuario.telefono ?? "",
      password: usuario.password ?? ""
    });

    document
      .getElementById("seccion-usuarios")
      ?.scrollIntoView({
        behavior: "smooth"
      });
  }

  function cancelarEdicionUsuario() {
    setUsuarioEditando(null);
    setUsuarioForm(usuarioInicial);
  }

  async function eliminarUsuario(id) {
    const confirmar = window.confirm(
      "¿Seguro que quieres eliminar este usuario?"
    );

    if (!confirmar) {
      return;
    }

    try {
      const respuesta = await fetch(
        `${API_USUARIOS}/${id}`,
        {
          method: "DELETE"
        }
      );

      const resultado = await obtenerJson(respuesta);

      if (!respuesta.ok) {
        throw new Error(
          resultado.error ||
            resultado.mensaje ||
            "No se pudo eliminar el usuario"
        );
      }

      mostrarMensaje(
        "Usuario eliminado correctamente."
      );

      await cargarUsuarios();
    } catch (errorPeticion) {
      console.error(errorPeticion);
      mostrarError(errorPeticion.message);
    }
  }

  /* =====================================
     AUTORES
  ===================================== */

  function cambiarAutor(evento) {
    const { name, value } = evento.target;

    setAutorForm((formularioActual) => ({
      ...formularioActual,
      [name]: value
    }));
  }

  async function guardarAutor(evento) {
    evento.preventDefault();

    try {
      const estaEditando = autorEditando !== null;

      const url = estaEditando
        ? `${API_AUTORES}/${autorEditando}`
        : API_AUTORES;

      const metodo = estaEditando ? "PUT" : "POST";

      const respuesta = await fetch(url, {
        method: metodo,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(autorForm)
      });

      const resultado = await obtenerJson(respuesta);

      if (!respuesta.ok) {
        throw new Error(
          resultado.error ||
            resultado.mensaje ||
            "No se pudo guardar el autor"
        );
      }

      mostrarMensaje(
        estaEditando
          ? "Autor actualizado correctamente."
          : "Autor agregado correctamente."
      );

      cancelarEdicionAutor();
      await cargarAutores();
    } catch (errorPeticion) {
      console.error(errorPeticion);
      mostrarError(errorPeticion.message);
    }
  }

  function editarAutor(autor) {
    setAutorEditando(autor.id);

    setAutorForm({
      nombre: autor.nombre ?? "",
      apellido: autor.apellido ?? "",
      pais: autor.pais ?? ""
    });

    document
      .getElementById("seccion-autores")
      ?.scrollIntoView({
        behavior: "smooth"
      });
  }

  function cancelarEdicionAutor() {
    setAutorEditando(null);
    setAutorForm(autorInicial);
  }

  async function eliminarAutor(id) {
    const confirmar = window.confirm(
      "¿Seguro que quieres eliminar este autor?"
    );

    if (!confirmar) {
      return;
    }

    try {
      const respuesta = await fetch(
        `${API_AUTORES}/${id}`,
        {
          method: "DELETE"
        }
      );

      const resultado = await obtenerJson(respuesta);

      if (!respuesta.ok) {
        throw new Error(
          resultado.error ||
            resultado.mensaje ||
            "No se pudo eliminar el autor"
        );
      }

      mostrarMensaje(
        "Autor eliminado correctamente."
      );

      await cargarAutores();
    } catch (errorPeticion) {
      console.error(errorPeticion);

      mostrarError(
        "No se pudo eliminar el autor. Revisa si tiene libros relacionados."
      );
    }
  }

  /* =====================================
     LIBROS
  ===================================== */

  function cambiarLibro(evento) {
    const { name, value } = evento.target;

    setLibroForm((formularioActual) => ({
      ...formularioActual,
      [name]: value
    }));
  }

  async function guardarLibro(evento) {
    evento.preventDefault();

    try {
      const estaEditando = libroEditando !== null;

      const url = estaEditando
        ? `${API_LIBROS}/${libroEditando}`
        : API_LIBROS;

      const metodo = estaEditando ? "PUT" : "POST";

      const libroParaEnviar = {
        titulo: libroForm.titulo.trim(),
        isbn: libroForm.isbn.trim(),
        año: Number(libroForm.año),
        cantidad: Number(libroForm.cantidad),
        autor_id: Number(libroForm.autor_id)
      };

      const respuesta = await fetch(url, {
        method: metodo,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(libroParaEnviar)
      });

      const resultado = await obtenerJson(respuesta);

      if (!respuesta.ok) {
        throw new Error(
          resultado.error ||
            resultado.mensaje ||
            "No se pudo guardar el libro"
        );
      }

      mostrarMensaje(
        estaEditando
          ? "Libro actualizado correctamente."
          : "Libro agregado correctamente."
      );

      cancelarEdicionLibro();
      await cargarLibros();
    } catch (errorPeticion) {
      console.error(errorPeticion);

      mostrarError(
        "No se pudo guardar el libro. Revisa los datos y el autor seleccionado."
      );
    }
  }

  function editarLibro(libro) {
    setLibroEditando(libro.id);

    setLibroForm({
      titulo: libro.titulo ?? "",
      isbn: libro.isbn ?? "",
      año: libro.año ?? "",
      cantidad: libro.cantidad ?? "",
      autor_id: libro.autor_id ?? ""
    });

    document
      .getElementById("seccion-libros")
      ?.scrollIntoView({
        behavior: "smooth"
      });
  }

  function cancelarEdicionLibro() {
    setLibroEditando(null);
    setLibroForm(libroInicial);
  }

  async function eliminarLibro(id) {
    const confirmar = window.confirm(
      "¿Seguro que quieres eliminar este libro?"
    );

    if (!confirmar) {
      return;
    }

    try {
      const respuesta = await fetch(
        `${API_LIBROS}/${id}`,
        {
          method: "DELETE"
        }
      );

      const resultado = await obtenerJson(respuesta);

      if (!respuesta.ok) {
        throw new Error(
          resultado.error ||
            resultado.mensaje ||
            "No se pudo eliminar el libro"
        );
      }

      mostrarMensaje(
        "Libro eliminado correctamente."
      );

      await cargarLibros();
    } catch (errorPeticion) {
      console.error(errorPeticion);
      mostrarError(errorPeticion.message);
    }
  }

  return (
    <>
      <nav className="navbar navbar-dark barra-principal">
        <div className="container">
          <span className="navbar-brand fw-bold">
            📚 Biblioteca Virtual
          </span>

          <div className="d-flex align-items-center gap-3 flex-wrap">
            <span className="text-white">
              Hola, {nombreUsuario}
            </span>

            <button
              type="button"
              className="btn btn-light btn-sm"
              onClick={onCerrarSesion}
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </nav>

      <main className="container py-4">
        <h1 className="titulo-principal">
          Panel de administración
        </h1>

        <p className="text-center text-muted mb-4">
          Gestión de usuarios, autores y libros con
          React
        </p>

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

        <div className="row g-4 mb-4">
          <div className="col-md-4">
            <div className="card tarjeta-resumen shadow-sm">
              <div className="card-body text-center">
                <h5>Usuarios</h5>
                <p className="numero-resumen">
                  {usuarios.length}
                </p>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card tarjeta-resumen shadow-sm">
              <div className="card-body text-center">
                <h5>Autores</h5>
                <p className="numero-resumen">
                  {autores.length}
                </p>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card tarjeta-resumen shadow-sm">
              <div className="card-body text-center">
                <h5>Libros</h5>
                <p className="numero-resumen">
                  {libros.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center mb-4">
          <button
            type="button"
            className="btn boton-rosa"
            onClick={cargarTodo}
          >
            Actualizar información
          </button>
        </div>

        {cargando ? (
          <div className="text-center py-5">
            <div
              className="spinner-border text-danger"
              role="status"
            >
              <span className="visually-hidden">
                Cargando...
              </span>
            </div>

            <p className="mt-3">
              Cargando información...
            </p>
          </div>
        ) : (
          <>
            {/* USUARIOS */}

            <section
              id="seccion-usuarios"
              className="card shadow-sm mb-4"
            >
              <div className="card-header encabezado-rosa">
                {usuarioEditando
                  ? "Editar usuario"
                  : "Agregar usuario"}
              </div>

              <div className="card-body">
                <form
                  className="row g-3 mb-4"
                  onSubmit={guardarUsuario}
                >
                  <div className="col-md-4">
                    <input
                      type="text"
                      name="nombre"
                      className="form-control"
                      placeholder="Nombre"
                      value={usuarioForm.nombre}
                      onChange={cambiarUsuario}
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <input
                      type="text"
                      name="apellido"
                      className="form-control"
                      placeholder="Apellido"
                      value={usuarioForm.apellido}
                      onChange={cambiarUsuario}
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <input
                      type="email"
                      name="correo"
                      className="form-control"
                      placeholder="Correo"
                      value={usuarioForm.correo}
                      onChange={cambiarUsuario}
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <input
                      type="text"
                      name="telefono"
                      className="form-control"
                      placeholder="Teléfono"
                      value={usuarioForm.telefono}
                      onChange={cambiarUsuario}
                    />
                  </div>

                  <div className="col-md-4">
                    <input
                      type="password"
                      name="password"
                      className="form-control"
                      placeholder="Contraseña"
                      value={usuarioForm.password}
                      onChange={cambiarUsuario}
                      minLength="6"
                      required
                    />
                  </div>

                  <div className="col-md-4 d-flex gap-2">
                    <button
                      type="submit"
                      className="btn boton-rosa flex-grow-1"
                    >
                      {usuarioEditando
                        ? "Actualizar"
                        : "Agregar"}
                    </button>

                    {usuarioEditando && (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={
                          cancelarEdicionUsuario
                        }
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>

                <div className="table-responsive">
                  <table className="table table-striped table-hover align-middle">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Nombre</th>
                        <th>Correo</th>
                        <th>Teléfono</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>

                    <tbody>
                      {usuarios.map((usuario) => (
                        <tr key={usuario.id}>
                          <td>{usuario.id}</td>

                          <td>
                            {usuario.nombre}{" "}
                            {usuario.apellido}
                          </td>

                          <td>{usuario.correo}</td>

                          <td>
                            {usuario.telefono ||
                              "Sin teléfono"}
                          </td>

                          <td>
                            <div className="acciones">
                              <button
                                type="button"
                                className="btn btn-warning btn-sm"
                                onClick={() =>
                                  editarUsuario(usuario)
                                }
                              >
                                Editar
                              </button>

                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() =>
                                  eliminarUsuario(
                                    usuario.id
                                  )
                                }
                              >
                                Eliminar
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {usuarios.length === 0 && (
                    <p className="text-center text-muted">
                      No hay usuarios registrados.
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* AUTORES */}

            <section
              id="seccion-autores"
              className="card shadow-sm mb-4"
            >
              <div className="card-header encabezado-verde">
                {autorEditando
                  ? "Editar autor"
                  : "Agregar autor"}
              </div>

              <div className="card-body">
                <form
                  className="row g-3 mb-4"
                  onSubmit={guardarAutor}
                >
                  <div className="col-md-4">
                    <input
                      type="text"
                      name="nombre"
                      className="form-control"
                      placeholder="Nombre"
                      value={autorForm.nombre}
                      onChange={cambiarAutor}
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <input
                      type="text"
                      name="apellido"
                      className="form-control"
                      placeholder="Apellido"
                      value={autorForm.apellido}
                      onChange={cambiarAutor}
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <input
                      type="text"
                      name="pais"
                      className="form-control"
                      placeholder="País"
                      value={autorForm.pais}
                      onChange={cambiarAutor}
                      required
                    />
                  </div>

                  <div className="col-12 d-flex gap-2">
                    <button
                      type="submit"
                      className="btn btn-success"
                    >
                      {autorEditando
                        ? "Actualizar autor"
                        : "Agregar autor"}
                    </button>

                    {autorEditando && (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={
                          cancelarEdicionAutor
                        }
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>

                <div className="table-responsive">
                  <table className="table table-striped table-hover align-middle">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Nombre</th>
                        <th>País</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>

                    <tbody>
                      {autores.map((autor) => (
                        <tr key={autor.id}>
                          <td>{autor.id}</td>

                          <td>
                            {autor.nombre}{" "}
                            {autor.apellido}
                          </td>

                          <td>{autor.pais}</td>

                          <td>
                            <div className="acciones">
                              <button
                                type="button"
                                className="btn btn-warning btn-sm"
                                onClick={() =>
                                  editarAutor(autor)
                                }
                              >
                                Editar
                              </button>

                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() =>
                                  eliminarAutor(autor.id)
                                }
                              >
                                Eliminar
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {autores.length === 0 && (
                    <p className="text-center text-muted">
                      No hay autores registrados.
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* LIBROS */}

            <section
              id="seccion-libros"
              className="card shadow-sm mb-4"
            >
              <div className="card-header encabezado-amarillo">
                {libroEditando
                  ? "Editar libro"
                  : "Agregar libro"}
              </div>

              <div className="card-body">
                <form
                  className="row g-3 mb-4"
                  onSubmit={guardarLibro}
                >
                  <div className="col-md-4">
                    <input
                      type="text"
                      name="titulo"
                      className="form-control"
                      placeholder="Título"
                      value={libroForm.titulo}
                      onChange={cambiarLibro}
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <input
                      type="text"
                      name="isbn"
                      className="form-control"
                      placeholder="ISBN"
                      value={libroForm.isbn}
                      onChange={cambiarLibro}
                      required
                    />
                  </div>

                  <div className="col-md-2">
                    <input
                      type="number"
                      name="año"
                      className="form-control"
                      placeholder="Año"
                      value={libroForm.año}
                      onChange={cambiarLibro}
                      min="0"
                      required
                    />
                  </div>

                  <div className="col-md-2">
                    <input
                      type="number"
                      name="cantidad"
                      className="form-control"
                      placeholder="Cantidad"
                      value={libroForm.cantidad}
                      onChange={cambiarLibro}
                      min="0"
                      required
                    />
                  </div>

                  <div className="col-md-5">
                    <select
                      name="autor_id"
                      className="form-select"
                      value={libroForm.autor_id}
                      onChange={cambiarLibro}
                      required
                    >
                      <option value="">
                        Selecciona un autor
                      </option>

                      {autores.map((autor) => (
                        <option
                          key={autor.id}
                          value={autor.id}
                        >
                          {autor.id} - {autor.nombre}{" "}
                          {autor.apellido}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-7 d-flex gap-2">
                    <button
                      type="submit"
                      className="btn btn-warning"
                    >
                      {libroEditando
                        ? "Actualizar libro"
                        : "Agregar libro"}
                    </button>

                    {libroEditando && (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={
                          cancelarEdicionLibro
                        }
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </form>

                <div className="table-responsive">
                  <table className="table table-striped table-hover align-middle">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Título</th>
                        <th>ISBN</th>
                        <th>Año</th>
                        <th>Cantidad</th>
                        <th>Autor ID</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>

                    <tbody>
                      {libros.map((libro) => (
                        <tr key={libro.id}>
                          <td>{libro.id}</td>
                          <td>{libro.titulo}</td>
                          <td>{libro.isbn}</td>
                          <td>{libro.año}</td>
                          <td>{libro.cantidad}</td>
                          <td>{libro.autor_id}</td>

                          <td>
                            <div className="acciones">
                              <button
                                type="button"
                                className="btn btn-warning btn-sm"
                                onClick={() =>
                                  editarLibro(libro)
                                }
                              >
                                Editar
                              </button>

                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() =>
                                  eliminarLibro(libro.id)
                                }
                              >
                                Eliminar
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {libros.length === 0 && (
                    <p className="text-center text-muted">
                      No hay libros registrados.
                    </p>
                  )}
                </div>
              </div>
            </section>
          </>
        )}
      </main>
    </>
  );
}

export default Dashboard;
