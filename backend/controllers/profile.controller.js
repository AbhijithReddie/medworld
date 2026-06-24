const {profileModel} =require('../models/profile.model');


exports.getProfileData=async(req,res)=>{
    const userId=req.body.userId;
    try{
        const profile=await profileModel.findOne({userId:userId});
        console.log(profile);
        if(!profile){
            return res.status(404).json({message:"Profile Not Found"});
        }
        return res.status(200).json(profile);
    }
    catch(e){
        console.log(e)
        return res.status(404).json({message:"Error in fetching Profile Data"});
    }
}

exports.addProfileData=async (req,res)=>{
    const pdata=req.body.profileData;
    const id=req.body.userId;
    try{
        const {fullName,email,phoneNumber,gender,address,medicalCondition,specificConditions,otherCondition}=pdata;
        const conditions = Array.isArray(specificConditions) ? specificConditions : [];
        const prof=await profileModel.findOne({userId:id});
        if(!prof){
            const pmodel=await profileModel.create({
                userId:id,
                fullName:fullName,
                email:email,
                phoneNumber:phoneNumber,
                gender:gender,
                address:address,
                medicalCondition:medicalCondition,
                specificConditions:conditions,
                otherCondition:otherCondition
            })
            return res.status(200).json(pmodel);
        }
        const pupdate=await profileModel.findOneAndUpdate({userId:id},
            {$set:{
                fullName:fullName,
                email:email,
                phoneNumber:phoneNumber,
                gender:gender,
                address:address,
                medicalCondition:medicalCondition,
                specificConditions:conditions,
                otherCondition:otherCondition
            }},
            {new:true}
        ).exec();
        return res.status(200).json(pupdate);
    }
    catch(e){
        console.log(e);
        return res.status(500).json({message:'Error in adding Profile'})
    }
}

exports.editProfile=async (req,res)=>{
    console.log("EDIT");
}