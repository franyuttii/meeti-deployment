const Sequelize = require("sequelize");
const db = require("../config/db");
const { v4: uuid } = require("uuid");
const slugLib = require("slug");
const slug = slugLib.default || slugLib;
const shortid = require("shortid");

const Usuarios = require("../models/Usuarios");
const Grupos = require("../models/Grupos");

const Meeti = db.define(
  "meeti",
  {
    id: {
      type: Sequelize.UUID,
      primaryKey: true,
      allowNull: false,
      defaultValue: uuid(),
    },
    titulo: {
      type: Sequelize.STRING,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "El título es obligatorio.",
        },
      },
    },
    slug: {
      type: Sequelize.STRING,
    },
    invitado: {
      type: Sequelize.STRING,
    },
    cupo: {
      type: Sequelize.INTEGER,
      defaultValue: 0,
    },
    descripcion: {
      type: Sequelize.TEXT,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "La descripción es obligatoria.",
        },
      },
    },
    fecha: {
      type: Sequelize.DATEONLY,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "La fecha es obligatoria.",
        },
      },
    },
    hora: {
      type: Sequelize.TIME,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "La hora es obligatoria.",
        },
      },
    },
    direccion: {
      type: Sequelize.STRING,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "La dirección es obligatoria.",
        },
      },
    },
    ciudad: {
      type: Sequelize.STRING,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "La ciudad es obligatoria.",
        },
      },
    },
    estado: {
      type: Sequelize.STRING,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "El estado es obligatorio.",
        },
      },
    },
    pais: {
      type: Sequelize.STRING,
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "El país es obligatorio.",
        },
      },
    },
    ubicacion: {
      type: Sequelize.GEOMETRY("POINT"),
    },
    interesados: {
      type: Sequelize.ARRAY(Sequelize.INTEGER),
      defaultValue: [],
    },
  },
  {
    hooks: {
      async beforeCreate(meeti) {
        const url = slug(meeti.titulo, {lower: true});
        meeti.slug = `${url}-${shortid.generate()}`;
        meeti.grupoId = meeti.grupoId.trim();
        console.log(meeti.grupoId + "'");
      },
    },
  }
);

Meeti.belongsTo(Usuarios);
Meeti.belongsTo(Grupos);

module.exports = Meeti;
