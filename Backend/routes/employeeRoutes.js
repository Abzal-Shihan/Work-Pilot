const express = require("express");

const router = express.Router();

const {
    createEmployee,
    getEmployees,
    getEligibleMentors,
    assignMentor,
    getMyMentor,
    getMyOnboardingChecklist,
    updateMyOnboardingChecklistItem,
    getEmployeeOnboardingChecklist
} = require("../controllers/employeeController");

const {
    protect,
    adminOnly,
    employeeOnly
} = require("../middleware/authMiddleware");
const {
    uploadEmployeePhoto,
    handleEmployeePhotoUploadError
} = require("../middleware/employeePhotoUpload");

router.get("/me/mentor", protect, employeeOnly, getMyMentor);
router.get(
    "/me/onboarding",
    protect,
    employeeOnly,
    getMyOnboardingChecklist
);
router.patch(
    "/me/onboarding/:key",
    protect,
    employeeOnly,
    updateMyOnboardingChecklistItem
);

router.use(protect, adminOnly);

// Create employee
router.post(
    "/",
    uploadEmployeePhoto,
    handleEmployeePhotoUploadError,
    createEmployee
);

// Get all employees
router.get("/", getEmployees);

// Get employees eligible to become mentors
router.get("/eligible-mentors", getEligibleMentors);

// Assign mentor to an employee
router.post("/assign-mentor", assignMentor);

// Get an employee's onboarding progress
router.get("/:id/onboarding", getEmployeeOnboardingChecklist);

module.exports = router;