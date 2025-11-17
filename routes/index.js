var express = require('express');
var router = express.Router();
const {getRecentPosts, getPostById, getPostsByUserId, getAllPosts, getAllThoughts, getCommentsByPostId} = require('../middleware/posts');

/* GET home page. */
router.get('/', getRecentPosts, getAllThoughts, function(req, res, next) {
  res.render('index', {
    title: 'CSC 317 App',
    showNav:true,
    showHeader: false,
    name:"Gets Subroto",
    showThumb:true,
    showThoughts: true,
    thoughts: res.locals.thoughts

  });
});

/** /home */
router.get('/home', getRecentPosts,getAllThoughts, function(req, res, next) {
  res.render('index', {
    title: 'Home',
    showNav:true,
    showHeader: false,
    showThumb:true,
    showThoughts: true,
    thoughts: res.locals.thoughts

  });
});
router.get('/index',getAllPosts,getAllThoughts, function(req, res, next) {
  res.render('index', {
    title: 'Home',
    showNav:true,
    showHeader: false,
    showThumb:true,
    showThoughts: true,

  });
});

/** /login */
router.get('/login',function(req,res,next){
  res.render('login', {
    title: 'Log-in',
    showHeader: true,
    showThumb:false


  });
});

/** /register */
router.get('/register',function(req,res,next){
  res.render('register', {
    title: 'Register',
    showHeader: true,

  });
});
router.get('/registration',function(req,res,next){
  res.render('register', {
    title: 'Register',
    showHeader: true,
  });
});



router.get('/profile', getRecentPosts, function(req,res,next){
  res.render('profile', {
    title: 'Profile',
    showNav:true,
    showHeader: false,
    showThumbBottom:true

  });
});

/** post */
router.get('/postvideo',function(req,res,next){
  res.render('postvideo', {
    title: 'Upload',
    showNav:true,
    showHeader: false
  });
});

/**
 * write
 */
router.get('/write', function (req, res, next) {
    res.render('write',{
      title: 'Write Something',
      showNav:true,
      showHeader: false
    });
});

/**
 * map
 */
router.get('/map', function (req, res, next) {
  res.render('map',{
    title: 'map',
    showNav:true,
    showHeader: false
  });
});

router.get('/upload',function(req,res,next){
  res.render('postvideo', {
    title: 'Upload',
    showNav:true,
    showHeader: false
  });
});

router.get('/viewpost',getRecentPosts,function(req,res,next){
  res.render('viewpost', {
    title: 'View Post',
    showNav:true,
    showHeader: false,
    showThumbBottom:true
  });
});

router.get('/post',getRecentPosts,function(req,res,next){
  res.render('postvideo', {
    title: 'Upload',
    showNav:true,
    showHeader: false,
    showThumbBottom:true
  });
});




router.get('/about',getRecentPosts,function(req,res,next){
  res.render('about',{
    showNav:true
  });
});



module.exports = router;
