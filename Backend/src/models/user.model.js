const mongoose=require("mongoose");

const userSchema=new mongoose.Schema({
    username:{
        type:String,
        unique:[true,"username already taken"],
        required:[true,"username is required"]
    },
    email:{
        type:String,
        unique:[true,"account already exists with this email"],
        required:[true,"email is required"]
    },
    password:{               
        type:String,
        required:[true,"password is required"]
    }},{
        timestamps:true
    }
)
const userModel=mongoose.model("User",userSchema);
module.exports=userModel;
    