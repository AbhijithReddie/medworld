require('dotenv').config()
const jwt=require('jsonwebtoken')
const {userModel}=require('../models/user.model');
const { loginModel } = require('../models/login.model');
exports.authenticateAdmin=async (req,res,next)=>{
    try{
        const authHeader = req.header('authorization');
        const token = authHeader && authHeader.split(' ')[1];
        if(!token){
            return res.status(401).json({access:false,message:"Unauthorized admin"})
        }
        jwt.verify(token,process.env.secretKey,(err,data)=>{
            if(err) return res.status(401).json({access:false,message:"Not Authorised"})
            const {role}=data
            if(role==='admin')
                next()
            else
                return res.status(403).json({access:false,message:"Forbidden: admin access required"})
        })
    }
    catch(err){
        console.log("ERROR PLEASE",err);
        res.status(500).json({message:"ERROR HAPPENED"});
    }
}