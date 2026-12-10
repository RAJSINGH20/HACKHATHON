import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { Admin } from "../models/Admin.model.js";
import { Farmer } from "../models/farmer.model.js";
import { Govt } from "../models/govt.model.js";

// ==========================================
// FARMER REGISTRATION  &&    LOGIN
// ==========================================

export const farmerRegistration = async (req, res) => {
    try {
        const {
            name,
            mobile,
            aadhaar,
            village,
            district,
            state,
            password,
        } = req.body;

        if (
            !name ||
            !mobile ||
            !aadhaar ||
            !village ||
            !district ||
            !state ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        // Check existing farmer
        const existingUser = await Farmer.findOne({
            $or: [{ mobile }, { aadhaar }],
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Farmer already registered",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const farmer = await Farmer.create({
            name,
            mobile,
            aadhaar,
            village,
            district,
            state,
            password: hashedPassword,
            role: "farmer",
        });

        return res.status(201).json({
            success: true,
            message: "Registration submitted. Your account is waiting for admin approval.",
            user: {
                id: farmer._id,
                name: farmer.name,
                mobile: farmer.mobile,
                role: farmer.role,
                approvalStatus: farmer.approvalStatus,
            },
        });
    } catch (error) {
        console.error("FARMER REGISTRATION ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
};

export const farmerLogin = async (req, res) => {
    try {
        const { mobile, password } = req.body;

        if (!mobile || !password) {
            return res.status(400).json({
                success: false,
                message: "Mobile number and password are required",
            });
        }

        const farmer = await Farmer.findOne({ mobile });

        if (!farmer) {
            return res.status(404).json({
                success: false,
                message: "Farmer not found",
            });
        }

        const isPasswordValid = await bcrypt.compare(password, farmer.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid password",
            });
        }

        if (farmer.approvalStatus && farmer.approvalStatus !== "approved") {
            return res.status(403).json({
                success: false,
                message: farmer.approvalStatus === "pending"
                    ? "Your account is waiting for admin approval."
                    : "Your account has not been approved. Please contact the administrator.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Farmer logged in successfully",
            user: {
                id: farmer._id,
                name: farmer.name,
                mobile: farmer.mobile,
                role: farmer.role,
            },
        });
    } catch (error) {
        console.error("FARMER LOGIN ERROR:", error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong, please try again later",
        });
    }
}

export const getFarmerProfile = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid farmer id" });
        }

        const farmer = await Farmer.findById(id).select("-password");

        if (!farmer) {
            return res.status(404).json({ success: false, message: "Farmer not found" });
        }

        return res.status(200).json({ success: true, user: farmer });
    } catch (error) {
        console.error("GET FARMER PROFILE ERROR:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

export const verifyFarmerQr = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid farmer QR code",
            });
        }

        const farmer = await Farmer.findById(id).select("-password").lean();

        if (!farmer) {
            return res.status(404).json({
                success: false,
                message: "Farmer not found",
            });
        }

        return res.status(200).json({
            success: true,
            verified: true,
            farmer,
        });
    } catch (error) {
        console.error("VERIFY FARMER QR ERROR:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to verify farmer QR code",
        });
    }
};

export const updateFarmerProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, mobile, aadhaar, village, district, state } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid farmer id" });
        }

        if (!name || !mobile || !aadhaar || !village || !district || !state) {
            return res.status(400).json({
                success: false,
                message: "Name, mobile, Aadhaar, village, district and state are required",
            });
        }

        const farmer = await Farmer.findByIdAndUpdate(
            id,
            {
                name: name.trim(),
                mobile: mobile.trim(),
                aadhaar: aadhaar.trim(),
                village: village.trim(),
                district: district.trim(),
                state: state.trim(),
            },
            { new: true, runValidators: true }
        ).select("-password");

        if (!farmer) {
            return res.status(404).json({ success: false, message: "Farmer not found" });
        }

        return res.status(200).json({
            success: true,
            message: "Farmer profile updated successfully",
            user: farmer,
        });
    } catch (error) {
        console.error("UPDATE FARMER PROFILE ERROR:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Mobile number or Aadhaar is already in use",
            });
        }

        return res.status(500).json({ success: false, message: "Server error" });
    }
};


// ==========================================
// ADMIN REGISTRATION  &&    LOGIN
// ==========================================

export const adminRegistration = async (req, res) => {
    try {
        const {
            name,
            email,
            mobile,
            department,
            adminId,
            password,
        } = req.body;

        if (
            !name ||
            !email ||
            !mobile ||
            !department ||
            !adminId ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        // Check existing admin
        const existingAdmin = await Admin.findOne({
            $or: [
                { email },
                { mobile },
                { adminId },
            ],
        });

        if (existingAdmin) {
            return res.status(409).json({
                success: false,
                message: "Admin already registered",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const admin = await Admin.create({
            name,
            email,
            mobile,
            department,
            adminId,
            password: hashedPassword,
            role: "admin",
        });

        return res.status(201).json({
            success: true,
            message: "Admin registered successfully",
            user: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role,
            },
        });
    } catch (error) {
        console.error("ADMIN REGISTRATION ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
};

export const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required",
            });
        }

        const admin = await Admin.findOne({ email });
        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin not found",
            });
        }

        const isPasswordValid = await bcrypt.compare(password, admin.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid password",
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is required to issue admin sessions");
            return res.status(500).json({
                success: false,
                message: "Admin authentication is not configured",
            });
        }

        const token = jwt.sign(
            { role: "admin" },
            process.env.JWT_SECRET,
            { subject: String(admin._id), expiresIn: "8h" }
        );
        return res.status(200).json({
            success: true,
            message: "Admin logged in successfully",
            token,
            user: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role,
            },
        });
    } catch (error) {
        console.error("ADMIN LOGIN ERROR:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
}

export const getAdminProfile = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid admin id",
            });
        }

        const admin = await Admin.findById(id).select("-password");

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin not found",
            });
        }

        return res.status(200).json({
            success: true,
            user: admin,
        });
    } catch (error) {
        console.error("GET ADMIN PROFILE ERROR:", error);
        return res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
};

export const updateAdminProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, mobile, department, adminId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid admin id",
            });
        }

        if (!name || !email || !mobile || !department || !adminId) {
            return res.status(400).json({
                success: false,
                message: "Name, email, mobile, department and admin ID are required",
            });
        }

        const admin = await Admin.findByIdAndUpdate(
            id,
            {
                name: name.trim(),
                email: email.trim().toLowerCase(),
                mobile: mobile.trim(),
                department: department.trim(),
                adminId: adminId.trim(),
            },
            { new: true, runValidators: true }
        ).select("-password");

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Admin profile updated successfully",
            user: admin,
        });
    } catch (error) {
        console.error("UPDATE ADMIN PROFILE ERROR:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email, mobile or admin ID is already in use",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
};

export const getAllAdmins = async (req, res) => {
    try {
        const admins = await Admin.find().select("-password").sort({ createdAt: -1 });
        return res.status(200).json({ success: true, admins });
    } catch (error) {
        console.error("GET ADMINS ERROR:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

export const deleteAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid admin id" });
        }

        const admin = await Admin.findByIdAndDelete(id);
        if (!admin) {
            return res.status(404).json({ success: false, message: "Admin not found" });
        }

        return res.status(200).json({ success: true, message: "Admin deleted successfully" });
    } catch (error) {
        console.error("DELETE ADMIN ERROR:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

// ==========================================
// GOVERNMENT REGISTRATION   &&    LOGIN
// ==========================================

export const govtRegistration = async (req, res) => {
    try {
        const {
            name,
            email,
            mobile,
            department,
            governmentId,
            office,
            password,
        } = req.body;

        if (
            !name ||
            !email ||
            !mobile ||
            !department ||
            !governmentId ||
            !office ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        const existingGovt = await Govt.findOne({
            $or: [
                { email },
                { mobile },
                { governmentId },
            ],
        });

        if (existingGovt) {
            return res.status(409).json({
                success: false,
                message: "Government account already exists",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const govt = await Govt.create({
            name,
            email,
            mobile,
            department,
            governmentId,
            office,
            password: hashedPassword,
            role: "government",
        });

        return res.status(201).json({
            success: true,
            message: "Government account registered successfully",
            user: {
                id: govt._id,
                name: govt.name,
                email: govt.email,
                role: govt.role,
            },
        });
    } catch (error) {
        console.error("GOVERNMENT REGISTRATION ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
};

export const govtLogin = async (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required",
        });
    }

    const govt = await Govt.findOne({ email });

    if (!govt) {
        return res.status(404).json({
            success: false,
            message: "Government account not found",
        });
    }

    const isPasswordValid = await bcrypt.compare(password, govt.password);

    if (!isPasswordValid) {
        return res.status(401).json({
            success: false,
            message: "Invalid password",
        });
    }

    return res.status(200).json({
        success: true,
        message: "Government account logged in successfully",
        user: {
            id: govt._id,
            name: govt.name,
            email: govt.email,
            role: govt.role,
        },
    });
}

export const getGovtProfile = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid government user id" });
        }

        const govt = await Govt.findById(id).select("-password");

        if (!govt) {
            return res.status(404).json({ success: false, message: "Government account not found" });
        }

        return res.status(200).json({ success: true, user: govt });
    } catch (error) {
        console.error("GET GOVERNMENT PROFILE ERROR:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

export const updateGovtProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, mobile, department, governmentId, office } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid government user id" });
        }

        if (!name || !email || !mobile || !department || !governmentId || !office) {
            return res.status(400).json({
                success: false,
                message: "Name, email, mobile, department, government ID and office are required",
            });
        }

        const govt = await Govt.findByIdAndUpdate(
            id,
            {
                name: name.trim(),
                email: email.trim().toLowerCase(),
                mobile: mobile.trim(),
                department: department.trim(),
                governmentId: governmentId.trim(),
                office: office.trim(),
            },
            { new: true, runValidators: true }
        ).select("-password");

        if (!govt) {
            return res.status(404).json({ success: false, message: "Government account not found" });
        }

        return res.status(200).json({
            success: true,
            message: "Government profile updated successfully",
            user: govt,
        });
    } catch (error) {
        console.error("UPDATE GOVERNMENT PROFILE ERROR:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email, mobile or government ID is already in use",
            });
        }

        return res.status(500).json({ success: false, message: "Server error" });
    }
};

export const getAllFarmers = async (req, res) => {
    try {
        const farmers = await Farmer.find().select("-password").sort({ createdAt: -1 });
        return res.status(200).json({
            success: true,
            message: "Farmers retrieved successfully",
            farmers,
        });
    } catch (error) {
        console.error("ERROR RETRIEVING FARMERS:", error);
        return res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
};

export const getPendingFarmers = async (req, res) => {
    try {
        const farmers = await Farmer.find({ approvalStatus: "pending" })
            .select("name mobile village district state createdAt approvalStatus")
            .sort({ createdAt: 1 });
        return res.status(200).json({ success: true, farmers });
    } catch (error) {
        console.error("GET PENDING FARMERS ERROR:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

export const updateFarmerApproval = async (req, res) => {
    try {
        const { id } = req.params;
        const { approvalStatus } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid farmer id" });
        }
        if (!["approved", "rejected"].includes(approvalStatus)) {
            return res.status(400).json({
                success: false,
                message: "Approval status must be approved or rejected",
            });
        }

        const farmer = await Farmer.findOneAndUpdate(
            { _id: id, approvalStatus: "pending" },
            { approvalStatus },
            { new: true, runValidators: true }
        ).select("name mobile approvalStatus");

        if (!farmer) {
            return res.status(404).json({
                success: false,
                message: "Pending farmer registration not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: approvalStatus === "approved"
                ? "Farmer approved successfully"
                : "Farmer registration rejected",
            farmer,
        });
    } catch (error) {
        console.error("UPDATE FARMER APPROVAL ERROR:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

export const deleteFarmer = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid farmer id" });
        }

        const farmer = await Farmer.findByIdAndDelete(id);
        if (!farmer) {
            return res.status(404).json({ success: false, message: "Farmer not found" });
        }

        return res.status(200).json({
            success: true,
            message: "Farmer deleted successfully",
        });
    } catch (error) {
        console.error("DELETE FARMER ERROR:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

export const getAllGovt = async (req, res) => {
    try {
        const governmentUsers = await Govt.find()
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Government users retrieved successfully",
            governmentUsers,
        });
    } catch (error) {
        console.error("ERROR RETRIEVING GOVERNMENT USERS:", error);
        return res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
};

export const deleteGovt = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid government user id" });
        }

        const govt = await Govt.findByIdAndDelete(id);
        if (!govt) {
            return res.status(404).json({ success: false, message: "Government account not found" });
        }

        return res.status(200).json({
            success: true,
            message: "Government account deleted successfully",
        });
    } catch (error) {
        console.error("DELETE GOVERNMENT USER ERROR:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};
