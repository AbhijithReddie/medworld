const express=require('express')

const profileRoutes=express.Router()
const controller=require('../controllers/profile.controller')
const { authenticateUser } = require('../middlewares/user.middleware')

profileRoutes.post('/',authenticateUser,controller.getProfileData);
profileRoutes.post('/edit',authenticateUser,controller.editProfile);
profileRoutes.post('/add',authenticateUser,controller.addProfileData);

module.exports=profileRoutes;