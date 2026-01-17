const Usuarios = require('../models/Usuarios');
const enviarEmail = require('../handlers/emails');

const multer = require("multer");
const shortid = require("shortid");
const fs = require('fs');

const configuracionMulter = {
    limits: { fileSize: 100000000 },
    storage: (fileStorage = multer.diskStorage({
        destination: (req, file, next) => {
            next(null, __dirname + "/../public/uploads/perfiles");
        },
        filename: (req, file, next) => {
            const extension = file.mimetype.split("/")[1];
            next(null, `${shortid.generate()}.${extension}`);
        },
    })),
    fileFilter(req, file, next) {
        if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') {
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
            if (error instanceof multer.MulterError) {
                if (error.code === 'LIMIT_FILE_SIZE') {
                    req.flash('error', 'El archivo es muy grande: Máximo 100kb');
                } else {
                    req.flash('error', error.message);
                }
            } else if (error.hasOwnProperty('message')) {
                req.flash('error', error.message);
            }
            res.redirect('/nuevo-grupo');
            return;
        } else {
            next();
        }
    });
};

exports.formCrearCuenta = (req, res) => {
    res.render('crear-cuenta', {
        nombrePagina: 'Crea tu Cuenta',
    });
}

exports.crearNuevaCuenta = async (req, res) => {
    const usuario = req.body;

    req.checkBody('confirmar', 'El password es obligatorio').notEmpty();
    req.checkBody('confirmar', 'Los passwords no son iguales').equals(req.body.password);

    //Leer los errores de express validator
    const erroresExpress = req.validationErrors();

    try {
        await Usuarios.create(usuario);

        //URL de confirmación 
        const url = `http://${req.headers.host}/confirmar-cuenta/${usuario.email}`;

        //Enviar email de confirmación
        await enviarEmail.enviarEmail({
            usuario,
            url,
            subject: 'Confirma tu cuenta de Meeti',
            archivo: 'confirmar-cuenta'
        });

        //Flash message y redireccionar
        req.flash('exito', 'Hemos enviado un correo, confirma tu cuenta');
        res.redirect('/iniciar-sesion');
    } catch (error) {
        //Extraer el mensaje de los errores
        const erroresSequelize = error.errors.map(err => err.message);

        //Extraer los errores de express validator
        const errExp = erroresExpress.map(err => err.msg);

        //Unirlos
        const listaErrores = [...erroresSequelize, ...errExp];

        req.flash('error', listaErrores);
        res.redirect('/crear-cuenta');
    }
}

//Confirma la cuenta del usuario
exports.confirmarCuenta = async (req, res, next) => {
    //Verificar que el usuario existe
    const usuario = await Usuarios.findOne({ where: { email: req.params.correo } });

    //Si no existe, redireccionar
    if (!usuario) {
        req.flash('error', 'No existe esa cuenta');
        res.redirect('/crear-cuenta');
        return next();
    }

    //Si existe, cambiar el estado a confirmado y redireccionar
    usuario.activo = 1;
    await usuario.save();

    req.flash('exito', 'Cuenta activada correctamente');
    res.redirect('/iniciar-sesion');
}

//Formulario para iniciar sesión
exports.formIniciarSesion = (req, res) => {
    res.render('iniciar-sesion', {
        nombrePagina: 'Iniciar Sesión',
    });
}

exports.formEditarPerfil = async (req, res) => {
    const usuario = await Usuarios.findByPk(req.user.id);

    res.render('editar-perfil', {
        nombrePagina: 'Editar Perfil',
        usuario
    })
}

exports.editarPerfil = async (req, res) => {
    const usuario = await Usuarios.findByPk(req.user.id);

    req.sanitizeBody('nombre');
    req.sanitizeBody('descripcion');
    req.sanitizeBody('email');

    //Leer Datos del Form
    const { nombre, descripcion, email } = req.body;


    usuario.nombre = nombre;
    usuario.descripcion = descripcion;
    usuario.email = email;

    //Guardar en la base de datos
    await usuario.save();
    req.flash('exito', 'Cambios guardados correctamente');
    res.redirect('/administracion');
}

exports.formCambiarPassword = (req, res) => {
    res.render('cambiar-password', {
        nombrePagina: 'Cambiar Password'
    })
}

exports.cambiarPassword = async (req, res, next) => {
    const usuario = await Usuarios.findByPk(req.user.id);

    //Verificar que el password actual sea correcto 
    if (!usuario.validarPassword(req.body.anterior)) {
        req.flash('error', 'El password anterior es incorrecto');
        res.redirect('/administracion');
        return next();
    }

    // Si el password es correcto, hashear el nuevo
    const hash = usuario.hashPassword(req.body.nuevo);

    //Asignar el password hasheado
    usuario.password = hash;

    //Guardar en la base de datos
    await usuario.save();

    req.logout(req.user, (err) => {
        if (err) return next(err);
        req.flash(
            "exito",
            "Password Modificado Correctamente, vuelve a iniciar sesión"
        );
        res.redirect("/iniciar-sesion");
    })
}

exports.formSubirImagenPerfil = async (req, res) => {
    const usuario = await Usuarios.findByPk(req.user.id);

    res.render('imagen-perfil', {
        nombrePagina: 'Subir imagen de perfil',
        usuario
    })
}

//Guarda la imagen nueva, elimina la anterior si aplica, y guarda el registro en la base de datos
exports.guardarImagenPerfil = async (req, res) => {
    const usuario = await Usuarios.findByPk(req.user.id);

    //Si hay imagen anterior eliminarla
    if (req.file && usuario.imagen) {
        const imagenAnteriorPath = __dirname + `/../public/uploads/perfiles/${usuario.imagen}`;

        //Eliminar la imagen anterior
        fs.unlink(imagenAnteriorPath, (error) => {
            if (error) {
                console.log(error);
            }
            return;
        })
    }

    //Almacenar la nueva imagen
    if(req.file) {
        usuario.imagen = req.file.filename;
    }

    //Almacenar en la base de datos y redireccionar
    await usuario.save();
    req.flash('exito', 'Imagen actualizada correctamente');
    res.redirect('/administracion');
}