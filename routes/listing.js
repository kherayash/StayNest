const express = require("express");
const router = express.Router();
const wrapAsync = require("../utilis/wrapAsync.js");
const  ExpressError  = require("../utilis/ExpressError.js");
const {listingSchema,reviewSchema} = require("../schema.js");
const Listing = require("../models/listing.js");
const { isLoggedIn, isOwner,validateListing } = require("../middleware.js");
const listingController = require("../controllers/listing.js");


const multer  = require('multer');
const {storage} = require("../cloudConfig.js");
const upload = multer({ storage });

router //index route +  create route
    .route("/")
    .get(wrapAsync(listingController.index))
    .post( isLoggedIn, validateListing,upload.single("listing[image]"), wrapAsync (listingController.createListing));
    


    // new route
router.get("/new", isLoggedIn,listingController.renderNewForm);


router.route("/:id") // show route+ update route  + delete route
.get( wrapAsync(listingController.showListings))
.put( isLoggedIn, isOwner ,validateListing,  upload.single("listing[image]"),wrapAsync(listingController.updateListing))
.delete( isLoggedIn,isOwner ,  wrapAsync (listingController.deleteListing));

//edit route

router.get("/:id/edit",  isLoggedIn,isOwner ,  wrapAsync (listingController.renderEditForm));














module.exports = router;