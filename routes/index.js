const express = require("express");
const router = express.Router();

const homeController = require("../controllers/homeController");
const usuariosController = require("../controllers/usuariosController");
const authController = require("../controllers/authController");
const adminController = require("../controllers/adminController");
const gruposController = require("../controllers/gruposController");
const meetiController = require("../controllers/meetiController");

const meetiControllerFE = require("../controllers/frontend/meetiControllerFE"); 
const usuariosControllerFE = require("../controllers/frontend/usuariosControllerFE")
const grupoControllerFE = require("../controllers/frontend/grupoControllerFE");
const comentariosControllerFE = require("../controllers/frontend/comentariosControllerFE");
const busquedaControllerFE = require("../controllers/frontend/busquedaControllerFE");

module.exports = function () {
  /***=== Area Publica ===***/
  router.get("/", homeController.home);

  //Muestra un Meeti
  router.get('/meeti/:slug', meetiControllerFE.mostrarMeeti);
  
  //Confirma asistencia a meeti
  router.post('/confirmar-asistencia/:slug', meetiControllerFE.confirmarAsistencia);
  
  //Muestra asistentes al Meeti
  router.get('/asistentes/:slug',meetiControllerFE.mostrarAsistentes);
  
  //Agrega comentarios en el Meeti
  router.post('/meeti/:id', comentariosControllerFE.agregarComentario);

  //Elimina comentarios en el meeti
  router.post('/eliminar-comentario', comentariosControllerFE.eliminarComentario);

  //Muestra Perfiles
  router.get('/usuarios/:id', usuariosControllerFE.mostrarUsuario);

  //Muestra los grupos
  router.get('/grupos/:id', grupoControllerFE.mostrarGrupo);

  //Muestra Meetis * categoria 
  router.get('/categoria/:categoria', meetiControllerFE.mostrarCategoria);

  //Añade la busqueda
  router.get('/busqueda', busquedaControllerFE.resultadosBusqueda);

  //Crear y confirmar cuentas
  router.get("/crear-cuenta", usuariosController.formCrearCuenta);
  router.post("/crear-cuenta", usuariosController.crearNuevaCuenta);
  router.get("/confirmar-cuenta/:correo", usuariosController.confirmarCuenta);

  router.get("/iniciar-sesion", usuariosController.formIniciarSesion);
  router.post("/iniciar-sesion", authController.autenticarUsuario);

  //Cerrar Sesion
  router.get('/cerrar-sesion', 
    authController.usuarioAutenticado,
    authController.cerrarSesion
  )


  /***=== Area Privada ===***/
  //Panel de administración
  router.get(
    "/administracion",
    authController.usuarioAutenticado,
    adminController.panelAdministracion
  );

  //Nuevos Grupos
  router.get(
    "/nuevo-grupo",
    authController.usuarioAutenticado,
    gruposController.formNuevoGrupo
  );
  router.post(
    "/nuevo-grupo",
    authController.usuarioAutenticado,
    gruposController.subirImagen,
    gruposController.crearGrupo
  );

  //Editar Grupos
  router.get(
    "/editar-grupo/:grupoId",
    authController.usuarioAutenticado,
    gruposController.formEditarGrupo
  )

  router.post(
    "/editar-grupo/:grupoId",
    authController.usuarioAutenticado,
    gruposController.editarGrupo
  )
  
  //Editar la imagen del grupo
  router.get(
    '/imagen-grupo/:grupoId',
    authController.usuarioAutenticado,
    gruposController.formEditarImagen
  )

  router.post(
    '/imagen-grupo/:grupoId',
    authController.usuarioAutenticado,
    gruposController.subirImagen,
    gruposController.editarImagen
  )

  //Eliminar un grupo
  router.get(
    '/eliminar-grupo/:grupoId',
    authController.usuarioAutenticado,
    gruposController.formEliminarGrupo
  )

  router.post(
    '/eliminar-grupo/:grupoId',
    authController.usuarioAutenticado,
    gruposController.eliminarGrupo
  )

  //Nuevos Meetis
  router.get(
    "/nuevo-meeti",
    authController.usuarioAutenticado,
    meetiController.formNuevoMeeti
  );
  
  router.post(
    "/nuevo-meeti",
    authController.usuarioAutenticado,
    meetiController.sanitizarMeeti,
    meetiController.crearMeeti
  );

  router.get('/editar-meeti/:id', 
    authController.usuarioAutenticado,
    meetiController.formEditarMeeti
  )

  router.post('/editar-meeti/:id', 
    authController.usuarioAutenticado,
    meetiController.editarMeeti
  )

  router.get('/eliminar-meeti/:id',
    authController.usuarioAutenticado,
    meetiController.formEliminarMeeti
  )

  router.post('/eliminar-meeti/:id',
    authController.usuarioAutenticado,
    meetiController.eliminarMeeti
  )

  //Editar el perfil
  router.get('/editar-perfil', 
    authController.usuarioAutenticado,
    usuariosController.formEditarPerfil
  )

  router.post('/editar-perfil', 
    authController.usuarioAutenticado,
    usuariosController.editarPerfil
  )


  //Cambiar Password
  router.get('/cambiar-password', 
    authController.usuarioAutenticado,
    usuariosController.formCambiarPassword
  )

  router.post('/cambiar-password', 
    authController.usuarioAutenticado,
    usuariosController.cambiarPassword
  )

  //Imagenes de Perfil
  router.get('/imagen-perfil', 
    authController.usuarioAutenticado,
    usuariosController.formSubirImagenPerfil
  )

  router.post('/imagen-perfil', 
    authController.usuarioAutenticado,
    usuariosController.subirImagen,
    usuariosController.guardarImagenPerfil
  )

  return router;
};