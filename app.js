if(process.env.NODE_ENV!="production"){
require('dotenv').config();
}

console.log(process.env.SECRET)
const express = require("express");
const app = express();
const mongoose  = require("mongoose");
const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utilis/wrapAsync.js");
const  ExpressError  = require("./utilis/ExpressError.js");
const {listingSchema,reviewSchema} = require("./schema.js");
const Review = require("./models/review.js");

const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const User = require("./models/user.js");

const listingsRouter = require("./routes/listing.js");    
const reviewsRouter = require("./routes/reviews.js");    
const userRouter = require("./routes/user.js");    

const dbUrl = process.env.ATLASDB_URL;
 
main().then(()=>{
    console.log("connected to DB");
}).catch((err)=>{
    console.log(err);
});

async function main(){
    await mongoose.connect(dbUrl);

};

app.set("view engine", "ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname,"/public")));    

const port = process.env.PORT || 8080;

app.listen(port, "0.0.0.0", () => {
    console.log(`App is listening on port ${port}`);
});


const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto:{
       secret: process.env.SECRET,
    },
    touchAfter:24*3600,
});
store.on("error",()=>{
    console.log("ERROR IN MONGO SESSION STORE",err);
});
// session section
const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized:true,
    cookie:{
        expires: Date.now() + 7*24*60*60*1000,
        maxAge: 7*24*60*60*1000,
        httpOnly:true,
    }
};

// app.get("/",(req,res)=>{
//     res.send("welcome to home");
// })



app.use(session(sessionOptions));
app.use(flash());


// authentication
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));


passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());



app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
})

// app.get("/demouser1", async(req,res)=>{
//     let fakeUser = new User({
//         email:"student1@gmail.com",
//         username:"delta-student1"
//     })
//    let registeredUser = await User.register(fakeUser,"helloworld");
//    res.send(registeredUser);
// })


app.use("/listings",listingsRouter);
app.use("/listings/:id/reviews",reviewsRouter);
app.use("/",userRouter);


app.use((req, res, next) => {
    next(new ExpressError(404, "page not found"));
});
// error middleware
app.use((err,req,res,next)=>{
    let {statusCode =500 ,message="something went wrong"} = err;
   res.status(statusCode).render("listings/error.ejs", { err })
})


// app.get("/testlisting", async (req,res)=>{
//     let sampleListing = new Listing({
//         title:"Mountains where peace live",
//         description:"come and feel peace",
//         price:1500,
//         location:"KedarKantha",
//         country:"India",
    
//     })
//     await sampleListing.save();
//     console.log("sample was saved");
//     res.send("Successful testing")

// })