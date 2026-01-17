const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const Usuarios = require('../models/Usuarios');
const { pass } = require('./emails');

passport.use(new LocalStrategy({
        usernameField: 'email',
        passwordField: 'password',
    },
    async(email, password, next) => {
        //Código se ejecuta cuando un usuario intenta iniciar sesión
        const usuario = await Usuarios.findOne({where: {email, activo: 1}});

        //Revisar si el usuario existe
        if(!usuario) return next(null, false, {
            message: 'El usuario no existe o no está confirmado'
        })

        //El usuario existe, verificar el password
        const verificarPass = usuario.validarPassword(password);

        //Si el password es incorrecto
        if(!verificarPass) return next(null, false, {
            message: 'Password incorrecto'
        });

        //Todo bien
        return next(null, usuario);
    }
));

passport.serializeUser(function(usuario, cb) {
    cb(null, usuario);
});

passport.deserializeUser(function(usuario, cb) {
    cb(null, usuario);
})

module.exports = passport;