const express = require('express');
const path = require('path');
const router = require('./routes');
const expressLayouts = require('express-ejs-layouts');
const bodyParser = require('body-parser');
const flash = require('connect-flash');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const expressValidator = require('express-validator');
const passport = require('./config/passport');

//Configuración de la base de datos
const db = require('./config/db');
    require('./models/Usuarios');
    require('./models/Categorias');
    require('./models/Grupos');
    require('./models/Meeti');
    require('./models/Comentarios'); 
db.sync().then(() => {
    console.log('Database connected');
}).catch(error => console.log(error));

//Variables de desarrollo   
require('dotenv').config({ path: 'variables.env' });

//Crear la app
const app = express();

//Body parser - Leer los datos del formulario
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

//Express validator
app.use(expressValidator());

//Habilitar ejs como template engine
app.use(expressLayouts);
app.set('view engine', 'ejs');

//Ubicación de las vistas
app.set('views', path.join(__dirname, './views'));

//Archivos estaticos
app.use(express.static('public'));

//Habilitar cookie parser
app.use(cookieParser());

//Agregar flash messages
app.use(flash());

//Crear la sesión
app.use(session({
    secret: process.env.SECRETO,
    key: process.env.KEY,
    resave: false,
    saveUninitialized: false
}));

//Inicializar passport
app.use(passport.initialize());
app.use(passport.session());

//Middleware (Usuario logueado, flash messages, fecha actual)
app.use((req, res, next) => {
    res.locals.usuario = {...req.user} || null;
    console.log({...req.user})
    res.locals.mensajes = req.flash();
    const fecha = new Date();
    res.locals.year = fecha.getFullYear();

    next();
});


//Routing
app.use('/', router());

//Leer el host y el puerto
const host = process.env.HOST || '0.0.0.0';
const port = process.env.PORT || 5000;


//Agrega el Puerto
app.listen(port, host, () => {
    console.log('El servidor está funcionando'  + process.env.PORT);
});