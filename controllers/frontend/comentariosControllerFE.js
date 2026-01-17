const Comentarios = require('../../models/Comentarios');
const Meeti = require('../../models/Meeti');

exports.agregarComentario = async(req, res, next) => {
  //Obtener el comentario
  const {comentario} = req.body;

  //Crear Comentario en la base de datos
  await Comentarios.create({
    mensaje: comentario,
    usuarioId: req.user.id,
    meetiId: req.params.id
  });

  //Redireccionar a la misma pagina
  res.redirect('back');
  next();
}

exports.eliminarComentario = async(req, res, next) => {
  //Tomar el Id
  const {comentarioId} = req.body;

  //Consultar el comentario
  const comentario = await Comentarios.findOne({
    where: {
      id: comentarioId
    }
  });

  //Verificar si existe
  if(!comentario) {
    res.status(404).send('Acción no válida');
    return next();
  }

  //Consultar el meeti al que pertenece el comentario
  const meeti = await Meeti.findOne({
    where: {
      id: comentario.meetiId
    }
  });


  //Verificar que el que lo borra sea el creador
  if(comentario.usuarioId === req.user.id || meeti.usuarioId === req.user.id) {
    //Eliminar de la base de dato
    await Comentarios.destroy({
      where: {
        id: comentario.id
      }
    })

    res.status(200).send('Eliminado Correctamente')
    return next();
  } else {
    res.status(403).send('Acción no válida');
    return next()
  }

}