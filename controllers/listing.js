const Listing = require("../models/listing.js");
const mbxGeocoding= require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient= mbxGeocoding({ accessToken: mapToken });

module.exports.index = async (req,res)=>{
    const allListings = await Listing.find({});
    res.render("listings/index", { allListings });
}

module.exports.renderNewForm =  (req,res)=>{
    
    res.render("listings/new.ejs");
};

module.exports.showListings = async (req, res) => {
    let { id } = req.params;

    const listing = await Listing.findById(id).populate({path:"reviews",populate:{path:"author"},}).populate("owner");


    if (!listing) {
        // throw new ExpressError(404, "Listing not found!");
        req.flash("error","Listing you  requested for does not exist!");
       return  res.redirect("/listings");
    }

    res.render("listings/show.ejs", { listing });
}

module.exports.createListing = async (req,res,next)=>{

    let response = await geocodingClient.forwardGeocode({
            query: req.body.listing.location,
            limit: 1
})
  .send()
        console.log(response);
      
     let url = req.file.path;
     let filename = req.file.filename;
     console.log(url ,"..",filename)
   let newListing =  new Listing(req.body.listing);
   newListing.image ={url,filename};
    newListing.owner = req.user._id;
    newListing.geometry = response.body.features[0].geometry;
    await  newListing.save(); 

       req.flash("success","New Listing Created");
       res.redirect("/listings");
    
 
};

module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    id = id.trim();

    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing you requested does not exist!");
        return res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url.replace(
        "/upload/",
        "/upload/h_300,w_250,c_fill/"
    );

    res.render("listings/edit.ejs", {
        listing,
        originalImageUrl
    });
};


module.exports.updateListing = async (req, res) => {

    let { id } = req.params;
    id = id.trim();

    let listing = await Listing.findByIdAndUpdate(
        id,
        { ...req.body.listing }
    );

    if (req.file) {
        let url = req.file.path;
        let filename = req.file.filename;

        listing.image = { url, filename };
        await listing.save();
    }

    req.flash("success", "Listing Updated");
    res.redirect(`/listings/${id}`);
};

module.exports.deleteListing = async (req,res)=>{
     let {id} = req.params;
    id = id.trim()
   let deletedListing = await Listing.findByIdAndDelete(id);
   console.log(deletedListing);
     req.flash("success","Listing deleted");
   res.redirect("/listings");
};

