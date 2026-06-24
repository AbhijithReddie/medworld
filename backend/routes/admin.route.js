const express=require('express')
const adminroutes=express.Router()
const controller=require('../controllers/product.controller')
const { authenticateAdmin } = require('../middlewares/admin.middleware')
const ordercontrol=require('../controllers/order.controller')

adminroutes.post('/product/:id',authenticateAdmin,controller.getProductData)
adminroutes.post('/getOrders',authenticateAdmin,ordercontrol.getOrderData)
adminroutes.post('/addProduct',authenticateAdmin,controller.productSave)
adminroutes.post('/delete/:id',authenticateAdmin,controller.productDelete)
adminroutes.post('/productEdit/:id',authenticateAdmin,controller.productEditSave)
adminroutes.post('/',authenticateAdmin,controller.getProduct)

module.exports=adminroutes