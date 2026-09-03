const createError = require("http-errors");
const express = require("express");
const favicon = require('serve-favicon');
const path = require("path");
const cookieParser = require("cookie-parser");
const logger = require("morgan");
const handlebars = require("express-handlebars");
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const flash = require("express-flash");
const profileRoutes = require('./routes/profile');

const indexRouter = require("./routes");
const usersRouter = require("./routes/users");
const postsRouter = require("./routes/posts");
const commentsRouter = require("./routes/comments");
const thoughtsRouter = require("./routes/thoughts");

const app = express();

const sessionStorage = new MySQLStore({/** default options*/},
                                                   require('./conf/database')
);

app.engine(
  "hbs",
  handlebars({
    layoutsDir: path.join(__dirname, "views/layouts"), //where to look for layouts
    partialsDir: path.join(__dirname, "views/partials"), // where to look for partials
    extname: ".hbs", //expected file extension for handlebars files
    defaultLayout: "layout", //default layout for app, general template for all pages in app
    helpers: {
        nonEmptyObject: function(obj){
            return obj && obj.constructor  === Object && Object.keys(obj).length > 0;
        },
        formatDate: function(dateTimeString){
            return new Date(dateTimeString).toLocaleString("en",{
                dateStyle:"full",
                timeStyle:"full",
            })
        },
        // Serialize a value to JSON so it can be handed to a React island via a
        // data-* attribute, e.g. <div data-island="LikeButton" data-props="{{json this}}">
        json: function(value){
            return JSON.stringify(value === undefined ? null : value);
        }
    }, //adding new helpers to handlebars for extra functionality
  })
);


// view engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "hbs");


app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(favicon(__dirname + '/public/favicon2.ico'));

app.use(session({
    key:"csid",
    secret:"key",
    store: sessionStorage,
    resave: false,
    saveUninitialized: true,
    cookie:{
        //this should be true, but we dont have a SSL/TSL certificate
        secure:false,
        maxAge:1000*60*10, // 10 minute session\
        httpOnly:true
    }
    }))
app.use(flash());

app.use(function (req, res, next) {
    if(req.session.user){
        res.locals.isLogged = true;
        res.locals.user = req.session.user;
    }
    console.log(req.session);
    next();
});

app.use("/public", express.static(path.join(__dirname, "public")));
app.use("/posts",postsRouter);
app.use("/", indexRouter); // route middleware from ./routes/index.js
app.use("/comments",commentsRouter);
app.use("/users", usersRouter); // route middleware from ./routes/users.js
app.use('/profile', profileRoutes);
app.use("/thoughts", thoughtsRouter);



/**
 * Catch all route, if we get to here then the 
 * resource requested could not be found.
 */
app.use((req,res,next) => {
  next(createError(404, `The route ${req.method} : ${req.url} does not exist.`));
})
  

/**
 * Error Handler, used to render the error html file
 * with relevant error information.
 */
app.use(function (err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = err;
  console.log(err);
  // render the error page
  res.status(err.status || 500);
  res.render("error");
});


module.exports = app;
