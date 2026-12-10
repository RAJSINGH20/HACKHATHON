import express, { Router } from "express"
import { requireAdmin } from "../Auth/adminAuth.js"
import { farmerRegistration, adminRegistration, govtRegistration, adminLogin, farmerLogin, govtLogin, getAllFarmers, getPendingFarmers, updateFarmerApproval, getAllAdmins, deleteAdmin, getAllGovt, deleteGovt, getAdminProfile, updateAdminProfile, getFarmerProfile, verifyFarmerQr, updateFarmerProfile, deleteFarmer, getGovtProfile, updateGovtProfile } from "../Controller/user.controller.js"

const app = Router()

app.post("/farmer_register", farmerRegistration)
app.post("/admin_register", adminRegistration)
app.post("/govt_register", govtRegistration)
app.post("/admin_login", adminLogin)
app.get("/get_admins", getAllAdmins)
app.get("/admin/:id", getAdminProfile)
app.put("/admin/:id", updateAdminProfile)
app.delete("/admin/:id", deleteAdmin)
app.post("/farmer_login", farmerLogin)
app.get("/farmer/verify/:id", verifyFarmerQr)
app.get("/farmers/pending-approval", requireAdmin, getPendingFarmers)
app.patch("/farmer/:id/approval", requireAdmin, updateFarmerApproval)
app.get("/farmer/:id", getFarmerProfile)
app.put("/farmer/:id", updateFarmerProfile)
app.delete("/farmer/:id", deleteFarmer)
app.post("/govt_login", govtLogin)
app.delete("/govt/:id", deleteGovt)
app.get("/govt/:id", getGovtProfile)
app.put("/govt/:id", updateGovtProfile)
app.get("/get_farmer/:id", getAllFarmers)
app.get("/get_govt", getAllGovt)

export default app