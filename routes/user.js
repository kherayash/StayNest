const express = require("express");
const router = express.Router({});
const User = require("../models/user.js")
const wrapAsync = require("../utilis/wrapAsync");
const passport = require("passport");
const{saveRedirectUrl} = require("../middleware.js");
const userController = require("../controllers/user.js");

router.route("/signup") //signup routes
.get(userController.renderSignUpForm)
.post( wrapAsync(userController.SignUp ));

router.route("/login") //login routes
.get(userController.renderLoginForm)
.post(saveRedirectUrl, passport.authenticate("local",{failureRedirect:'/login',failureFlash:true}),userController.logIn )



 
router.get("/logout",userController.logOut);

module.exports = router;