const Grupos = require("../models/Grupos");
const Meeti = require("../models/Meeti");

exports.formNuevoMeeti = async(req, res) => {
  const grupos = await Grupos.findAll({ usuarioId: req.user.id });

  res.render("nuevo-meeti", {
    nombrePagina: "Crear Nuevo Meeti",
    grupos
  });
}

exports.crearMeeti = async(req, res) => {
  //Obtener los datos
  const meeti = req.body;

  //Asignar el usuario
  meeti.usuarioId = req.user.id;

  //Almacena la ubicación con un point
  const point = {type: 'Point', coordinates: [parseFloat(req.body.lat), parseFloat(req.body.lng)]};
  meeti.ubicacion = point;

  //Cupo opcional 
  if(req.body.cupo === '') {
    meeti.cupo = 0;
  }

  //Almacenar en la base de datos
  try {
    await Meeti.create(meeti);
    req.flash('exito', 'Se ha creado el meeti correctamente');
    return res.redirect('/administracion');
  } catch (error) {
    console.log(error);

    //Extraer el mensaje de los errores
    const erroresSequelize = error.errors.map(err => err.message);
    
    req.flash('error', erroresSequelize);
    return res.redirect('/nuevo-meeti');
  }
}

//Sanitiza los meetis
exports.sanitizarMeeti = (req, res, next) => {
  req.sanitizeBody('titulo');
  req.sanitizeBody('invitado');
  req.sanitizeBody('cupo');
  req.sanitizeBody('fecha');
  req.sanitizeBody('hora');
  req.sanitizeBody('direccion');
  req.sanitizeBody('ciudad');
  req.sanitizeBody('estado');
  req.sanitizeBody('pais');
  req.sanitizeBody('lat');
  req.sanitizeBody('lng');
  req.sanitizeBody('grupoId');

  next();
}

exports.formEditarMeeti = async (req, res, next) => {
  const consultas = [];

  consultas.push(
    Grupos.findAll({
      where: {
        usuarioId: req.user.id
      }
    })
  );

  consultas.push(Meeti.findByPk(
    req.params.id
  ));

  const [grupos, meeti] = await Promise.all(consultas); 

  if(!grupos || !meeti) {
    req.flash('error', 'Operación no valida');
    res.redirect('/administracion');
    return next();
  }

  res.render('editar-meeti', {
    nombrePagina: `Editar Meeti: ${meeti.titulo}`,
    grupos,
    meeti
  })
}

exports.editarMeeti = async(req, res, next) => {
  const meeti = await Meeti.findOne({
    where: {
      id: req.params.id,
      usuarioId: req.user.id
    }
  })

  if(!meeti) {
    req.flash('error', 'Operación no valida');
    res.redirect('/administracion');
    return next();
  }

  const {grupoId, titulo, invitado, fecha, hora, cupo, descripcion, direccion, ciudad, estado, pais, lat, lng} = req.body;

  meeti.grupoId = grupoId;
  meeti.titulo = titulo;
  meeti.invitado = invitado;
  meeti.fecha = fecha; 
  meeti.hora = hora;
  meeti.cupo = cupo;
  meeti.descripcion = descripcion;
  meeti.direccion = direccion;
  meeti.ciudad = ciudad;
  meeti.estado = estado;
  meeti.pais = pais;

  const point = {type: 'Point', coordinates: [parseFloat(lat), parseFloat(lng)]}

  meeti.ubicacion = point;

  //Guardar en la base de datos
  await meeti.save();

  req.flash('exito', 'Cambios guardados correctamente');
  res.redirect('/administracion');
}

exports.formEliminarMeeti = async(req, res, next) => {
  const meeti = await Meeti.findOne({
    where: {
      id: req.params.id,
      usuarioId: req.user.id
    }
  })

  if(!meeti) {
    req.flash('error', 'Operación no valida');
    res.redirect('/administracion');
    return next();
  }

  res.render('eliminar-meeti', {
    nombrePagina: `Eliminar Meeti: ${meeti.titulo}`
  })
}

exports.eliminarMeeti = async(req, res) => {
  await Meeti.destroy({
    where: {
      id: req.params.id,
      usuarioId: req.user.id
    }
  })

  req.flash('exito', 'Meeti eliminado');
  res.redirect('/administracion')
}