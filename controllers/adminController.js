const Sequelize = require("sequelize");
const Grupos = require("../models/Grupos");
const Meeti = require("../models/Meeti");
const moment = require("moment");

const Op = Sequelize.Op;

exports.panelAdministracion = async (req, res) => {
  const consultas = [];

  consultas.push(
    Grupos.findAll({
      where: {
        usuarioId: req.user.id,
      },
    })
  );

  consultas.push(
    Meeti.findAll({
        where: {
            usuarioId: req.user.id,
            fecha: {
                [Op.gte]: moment( new Date() ).format('YYYY-MM-DD')
            }
        },
        order: [
          ['fecha', 'ASC']
        ]
    })
  )

  consultas.push(
    Meeti.findAll({
        where: {
            usuarioId: req.user.id,
            fecha: {
                [Op.lt]: moment( new Date() ).format('YYYY-MM-DD')
            }
        }
    })
  )

  //Arary
  const [grupos, meeti, anteriores] = await Promise.all(consultas);

  return res.render("administracion", {
    nombrePagina: "Panel de administración",
    grupos,
    meeti,
    anteriores,
    moment
  });
};
