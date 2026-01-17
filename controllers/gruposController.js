const Categorias = require("../models/Categorias");
const Grupos = require("../models/Grupos");
const multer = require("multer");
const shortid = require("shortid");
const fs = require('fs');

const configuracionMulter = {
    limits: {fileSize: 10000000},
    storage: (fileStorage = multer.diskStorage({
        destination: (req, file, next) => {
        next(null, __dirname + "/../public/uploads/grupos");
        },
        filename: (req, file, next) => {
        const extension = file.mimetype.split("/")[1];
        next(null, `${shortid.generate()}.${extension}`);
        },
    })),
    fileFilter(req, file, next) {
        if(file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') {
            //El formato es válido
            return next(null, true);
        } else {
            //El formato no es válido
            return next(new Error('Formato no válido'), false);
        }
    }
};

const upload = multer(configuracionMulter).single("imagen");

exports.subirImagen = (req, res, next) => {
  upload(req, res, function (error) {
    if (error) {
      if(error instanceof multer.MulterError) {
        if(error.code === 'LIMIT_FILE_SIZE') {
            req.flash('error', 'El archivo es muy grande: Máximo 100kb');
        } else {
            req.flash('error', error.message);
        }
      } else if(error.hasOwnProperty('message')) {
        req.flash('error', error.message);
      }
        res.redirect('/nuevo-grupo');
      return;
    } else {
      next();
    }
  });
};

exports.formNuevoGrupo = async (req, res) => {
  const categorias = await Categorias.findAll();

  res.render("nuevo-grupo", {
    nombrePagina: "Nuevo Grupo",
    categorias,
  });
};

//Almacena los grupos en la BD
exports.crearGrupo = async (req, res) => {
  // Sanitizar los campos
  req.sanitizeBody("nombre");
  req.sanitizeBody("url");

  const grupo = req.body;

  //Almacena el usuario autenticado como el creador del grupo
  grupo.usuarioId = req.user.id;

  //Leer la imagen
  if(req.file) {
    grupo.imagen = req.file.filename;
  }

  try {
    //Almacenar en la BD
    await Grupos.create(grupo);
    req.flash("exito", "Se ha creado el grupo correctamente");
    res.redirect("/administracion");
  } catch (error) {
    //Extraer el mensaje de los errores
    const erroresSequelize = error.errors.map((err) => err.message);

    req.flash("error", erroresSequelize);
    res.redirect("/nuevo-grupo");
  }
};

exports.formEditarGrupo = async (req, res) => {
  const consultas = [];
  consultas.push(Grupos.findByPk(req.params.grupoId));
  consultas.push(Categorias.findAll());

  //Promise con await
  const [grupo, categorias] = await Promise.all(consultas);

  console.log(typeof grupo.categoriaId);
  console.log(typeof categorias[0].id);

  return res.render("editar-grupo", {
    nombrePagina: `Editar Grupo: ${grupo.nombre}`,
    grupo,
    categorias
  })
};

//Guardar los cambios en la BD
exports.editarGrupo = async (req, res, next) => {
  const grupo = await Grupos.findOne({
    where: {
      id: req.params.grupoId,
      usuarioId: req.user.id
    }
  });

  //Si no existe el grupo, o no es el dueño
  if(!grupo) {
    req.flash('error', 'Operación no válida');
    res.redirect('/administracion');
    return next();
  }

  //Todo bien, leer los datos
  const {nombre, descripcion, categoriaId, url} = req.body;

  //Asignar los valores
  grupo.nombre = nombre;
  grupo.descripcion = descripcion;
  grupo.categoriaId = categoriaId;
  grupo.url = url;

  //Guardar en la BD
  await grupo.save();

  req.flash('exito', 'Cambios guardados correctamente');
  res.redirect('/administracion');
};

//Muestra el formulario para editar la imagen de un grupo
exports.formEditarImagen = async(req, res) => {
  const grupo = await Grupos.findOne({
    where: {
      id: req.params.grupoId,
      usuarioId: req.user.id
    }
  });
  
  res.render('imagen-grupo', {
    nombrePagina: `Editar Imagen Grupo: ${grupo.nombre}`,
    grupo
  })
}

exports.editarImagen = async(req, res, next) => {
  const grupo = await Grupos.findOne({
    where: {
      id: req.params.grupoId,
      usuarioId: req.user.id
    }
  });
  
  //Validar que exista el grupo y que el usuario sea el dueño
  if(!grupo) {
    req.flash('error', 'Operación no válida');
    res.redirect('/administracion');
    return next();
  }

  //Si hay imagen anterior y nueva, borrar la anterior
  if(req.file && grupo.imagen) {
    const imagenAnteriorPath = __dirname + `/../public/uploads/grupos/${grupo.imagen}`;
    
    //Eliminar la imagen anterior
    fs.unlink(imagenAnteriorPath, (error) => {
      if(error) {
        console.log(error);
      }
      return;
    })
  }

  //Si hay nueva imagen, asignarla
  if(req.file) {
    grupo.imagen = req.file.filename;
  }

  //Guardar en la BD
  await grupo.save();
  req.flash('exito', 'Imagen actualizada correctamente');
  res.redirect('/administracion');
}

exports.formEliminarGrupo = async(req, res, next) => {
  const grupo = await Grupos.findOne({
    where: {
      id: req.params.grupoId,
      usuarioId: req.user.id
    }
  })

  if(!grupo) {
    req.flash('error', 'Operación no válida');
    res.redirect('/administracion');
    return next();
  }

  res.render('eliminar-grupo', {
    nombrePagina: `Eliminar Grupo: ${grupo.nombre}`,
  });
}

exports.eliminarGrupo = async(req, res, next) => {
  const grupo = await Grupos.findOne({
    where: {
      id: req.params.grupoId,
      usuarioId: req.user.id
    }
  })

  if(!grupo) {
    req.flash('error', 'Operación no válida');
    res.redirect('/administracion');
    return next();
  }

  if(grupo.imagen) {
    const imagenAnteriorPath = __dirname + `/../public/uploads/grupos/${grupo.imagen}`;
    
    //Eliminar la imagen anterior
    fs.unlink(imagenAnteriorPath, (error) => {
      if(error) {
        console.log(error);
      }
      return;
    })
  }

  //Eliminar el grupo
  await Grupos.destroy({
    where: {
      id: req.params.grupoId
    }
  });

  //Redireccionar
  req.flash('exito', 'Grupo eliminado correctamente');
  res.redirect('/administracion');
}