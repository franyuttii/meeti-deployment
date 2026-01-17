const Meeti = require("../../models/Meeti");
const Grupos = require("../../models/Grupos");
const Usuarios = require("../../models/Usuarios");
const Sequelize = require("sequelize");
const Op = Sequelize.Op;
const moment = require("moment");

exports.resultadosBusqueda = async (req, res) => {
  //Leer Datos
  const { categoria, titulo, ciudad, pais } = req.query;

  let include;

  if(categoria === '') {
    include = [
      {
        model: Grupos,
      },
      {
        model: Usuarios,
        attributes: ["id", "nombre", "imagen"],
      },
    ];
  } else {
    include = [
      {
        model: Grupos,
        where: {
          categoriaId: {
            [Op.eq]: categoria,
          },
        },
      },
      {
        model: Usuarios,
        attributes: ["id", "nombre", "imagen"],
      },
    ];
  }



  //Filtar los meetis por los terminos de busqueda
  const meetis = await Meeti.findAll({
    where: {
      titulo: {
        [Op.iLike]: "%" + titulo + "%",
      },
      ciudad: {
        [Op.iLike]: "%" + ciudad + "%",
      },
      pais: {
        [Op.iLike]: "%" + pais + "%",
      },
    },
    include
  });

  //Pasar los resultados a la vista
  res.render("busqueda", {
    nombrePagina: "Resultados Búsqueda",
    meetis,
    moment,
  });
};
