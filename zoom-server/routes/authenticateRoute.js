const { UserLogin, getRoleCode, getClient, getDepartMent, getClientAdmin, addClient, deleteClient, addDepartment, deleteDepartment, updateDepartment, updateClient } = require('../controller/authenticateCont')

const express  = require('express');
const { requireAdmin } = require('../middleware/requireAuth');
const { roleData } = require('../utils/constant');

const superAdminOnly = requireAdmin(roleData.sRole);

const router = express.Router();

router.post('/login',UserLogin);
router.post('/getRoleCode', getRoleCode)
router.get('/getClient', getClient)
router.post('/addClient', superAdminOnly, addClient)
router.post('/deleteClient', superAdminOnly, deleteClient)
router.post('/getClientAdmin', getClientAdmin)
router.post('/getDepartment', getDepartMent);
router.post('/addDepartment', superAdminOnly, addDepartment)
router.post('/deleteDepartment', superAdminOnly, deleteDepartment);
router.post('/updateDepartmentWithId', superAdminOnly, updateDepartment);
router.post('/updateClientWithId', superAdminOnly, updateClient)

module.exports = router;