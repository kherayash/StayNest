const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose").default;

const userSchema = new Schema({
    email:{
        type: String,
        required: true,
    },

});

userSchema.plugin(passportLocalMongoose); // automatically implemented username, salting , hashed form and password


module.exports = mongoose.model("user", userSchema);
