const { userModel } = require("../models/user.model");

exports.checkingUserName = async (req,res)=>{
    const username=req.params.username;
    if(username.length<8){ 
       return res.json({message:"Username should be of minimum 8 characters",status:false})
    }
    const user=await userModel.findOne({username:username})
    console.log(user);
    if(user) return res.json({message:"Username Already Exists",status:false})
    return res.json({message:"Username Available",status:true})
}

exports.checkingPassword = async (req,res)=>{
    const password=req.params.password;
    if(!password.match(/^(?=.*[a-z].*[a-z])(?=.*\d)(?=.*[A-Z].*[A-Z])(?=.*[@#$%^&+=!]).{8,}$/)){
        return res.json({message:"Password should be at least 8 characters and contain a minimum of 2 lowercase letters, 2 uppercase letters, 1 digit, and 1 special character",status:false})
    }
    return res.json({message:"Valid Password",status:true})
}