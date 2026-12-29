const User = require("../models/User");
const bcrypt = require("bcryptjs");
const fs = require("fs/promises");
const path = require("path");
const { randomUUID } = require("crypto");
const onboardingChecklistTemplate = require("../config/onboardingChecklist");
const {
    getImageExtension,
    getExtensionForMimeType
} = require("../middleware/employeePhotoUpload");
const {
    createAndSendNotification
} = require("../socket/notificationService");

// Calculate the date when an employee completes 6 months
const getMentorEligibilityDate = (joiningDate) => {
    const date = new Date(joiningDate);
    const originalDay = date.getDate();

    date.setDate(1);
    date.setMonth(date.getMonth() + 6);

    const lastDayOfMonth = new Date(
        date.getFullYear(),
        date.getMonth() + 1,
        0
    ).getDate();

    date.setDate(Math.min(originalDay, lastDayOfMonth));

    return date;
};

// Check mentor eligibility
const isMentorEligible = (employee) => {
    if (!employee.dateOfJoining) {
        return false;
    }

    const eligibilityDate = getMentorEligibilityDate(
        employee.dateOfJoining
    );

    return new Date() >= eligibilityDate;
};

const initializeOnboardingChecklist = (employee) => {
    employee.onboardingChecklist = onboardingChecklistTemplate.map(
        (item) => ({
            ...item,
            completed: false,
            completedAt: null
        })
    );
};

const ensureOnboardingChecklist = async (employee) => {
    if (!employee.onboardingChecklist?.length) {
        initializeOnboardingChecklist(employee);
        await employee.save();
    }

    return employee;
};

// 1. CREATE EMPLOYEE
const createEmployee = async (req, res) => {
    let savedPhotoPath = null;

    try {
        const {
            name,
            email,
            password,
            dateOfJoining
        } = req.body;

        if (!name || !email || !password || !dateOfJoining) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const joiningDate = new Date(dateOfJoining);

        if (isNaN(joiningDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid joining date"
            });
        }

        if (joiningDate > new Date()) {
            return res.status(400).json({
                success: false,
                message: "Joining date cannot be in the future"
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        let profilePhoto = "";

        if (req.file) {
            const extension = getImageExtension(req.file.buffer);
            const expectedExtension = getExtensionForMimeType(
                req.file.mimetype
            );

            if (!extension || extension !== expectedExtension) {
                return res.status(400).json({
                    success: false,
                    message: "Photo must be a valid JPEG, PNG, or WebP image."
                });
            }

            const fileName = `${randomUUID()}.${extension}`;
            const uploadDirectory = path.join(
                __dirname,
                "..",
                "uploads",
                "employees"
            );

            await fs.mkdir(uploadDirectory, { recursive: true });

            savedPhotoPath = path.join(uploadDirectory, fileName);
            await fs.writeFile(savedPhotoPath, req.file.buffer, {
                flag: "wx"
            });
            profilePhoto = `/uploads/employees/${fileName}`;
        }

        const employee = await User.create({
            name,
            email: email.toLowerCase().trim(),
            password: hashedPassword,
            role: "employee",
            dateOfJoining: joiningDate,
            profilePhoto,
            onboardingChecklist: onboardingChecklistTemplate.map(
                (item) => ({
                    ...item,
                    completed: false,
                    completedAt: null
                })
            )
        });

        savedPhotoPath = null;

        res.status(201).json({
            success: true,
            message: "Employee created successfully",
            employee: {
                id: employee._id,
                name: employee.name,
                email: employee.email,
                role: employee.role,
                dateOfJoining: employee.dateOfJoining,
                profilePhoto: employee.profilePhoto,
                mentorEligible: isMentorEligible(employee)
            }
        });

    } catch (error) {
        if (savedPhotoPath) {
            try {
                await fs.unlink(savedPhotoPath);
            } catch (cleanupError) {
                if (cleanupError.code !== "ENOENT") {
                    console.error(
                        "Employee photo cleanup failed:",
                        cleanupError
                    );
                }
            }
        }

        console.error("Create employee error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create employee"
        });
    }
};


// 2. GET ALL EMPLOYEES
const getEmployees = async (req, res) => {
    try {
        const employees = await User.find({
            role: "employee"
        })
            .populate("mentorId", "name email dateOfJoining profilePhoto")
            .select("-password")
            .sort({ createdAt: -1 });

        for (const employee of employees) {
            await ensureOnboardingChecklist(employee);
        }

        const employeeList = employees.map((employee) => ({
            id: employee._id,
            name: employee.name,
            email: employee.email,
            dateOfJoining: employee.dateOfJoining,
            profilePhoto: employee.profilePhoto,
            mentorId: employee.mentorId
                ? {
                    id: employee.mentorId._id,
                    name: employee.mentorId.name,
                    email: employee.mentorId.email,
                    dateOfJoining: employee.mentorId.dateOfJoining,
                    profilePhoto: employee.mentorId.profilePhoto
                }
                : null,
            onboardingChecklist: employee.onboardingChecklist,
            isActive: employee.isActive,
            mentorEligible: isMentorEligible(employee)
        }));

        res.status(200).json({
            success: true,
            count: employeeList.length,
            employees: employeeList
        });

    } catch (error) {
        console.error("Get employees error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch employees"
        });
    }
};


// 3. GET ELIGIBLE MENTORS
const getEligibleMentors = async (req, res) => {
    try {
        const employees = await User.find({
            role: "employee",
            isActive: true
        }).select("-password");

        const eligibleMentors = employees
            .filter(isMentorEligible)
            .map((employee) => ({
                id: employee._id,
                name: employee.name,
                email: employee.email,
                dateOfJoining: employee.dateOfJoining,
                profilePhoto: employee.profilePhoto
            }));

        res.status(200).json({
            success: true,
            count: eligibleMentors.length,
            mentors: eligibleMentors
        });

    } catch (error) {
        console.error("Get mentors error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch eligible mentors"
        });
    }
};


// 4. ASSIGN MENTOR TO NEW EMPLOYEE
const assignMentor = async (req, res) => {
    try {
        const { employeeId, mentorId } = req.body;

        if (!employeeId || !mentorId) {
            return res.status(400).json({
                success: false,
                message: "Employee ID and mentor ID are required"
            });
        }

        if (employeeId === mentorId) {
            return res.status(400).json({
                success: false,
                message: "An employee cannot be their own mentor"
            });
        }

        const employee = await User.findOne({
            _id: employeeId,
            role: "employee",
            isActive: true
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found or inactive"
            });
        }

        const mentor = await User.findOne({
            _id: mentorId,
            role: "employee",
            isActive: true
        });

        if (!mentor) {
            return res.status(404).json({
                success: false,
                message: "Mentor not found or inactive"
            });
        }

        if (!isMentorEligible(mentor)) {
            return res.status(400).json({
                success: false,
                message: "This employee has not completed 6 months yet"
            });
        }

        if (isMentorEligible(employee)) {
            return res.status(400).json({
                success: false,
                message: "Mentors can only be assigned to employees who have not completed 6 months"
            });
        }

        employee.mentorId = mentor._id;

        await employee.save();

        try {
            await createAndSendNotification({
                recipient: employee._id,
                sender: req.user._id,
                type: "mentor-assigned",
                message: `${mentor.name} is now your assigned mentor.`,
                relatedTask: null
            });
        } catch (notificationError) {
            console.error(
                "Mentor assignment notification error:",
                notificationError
            );
        }

        res.status(200).json({
            success: true,
            message: "Mentor assigned successfully",
            employee: {
                id: employee._id,
                name: employee.name,
                mentorId: mentor._id,
                mentor: {
                    id: mentor._id,
                    name: mentor.name,
                    email: mentor.email,
                    dateOfJoining: mentor.dateOfJoining,
                    profilePhoto: mentor.profilePhoto
                }
            }
        });

    } catch (error) {
        console.error("Assign mentor error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to assign mentor"
        });
    }
};

const getMyMentor = async (req, res) => {
    try {
        const employee = await User.findById(req.user._id)
            .populate("mentorId", "name email dateOfJoining profilePhoto");

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        const mentor = employee.mentorId
            ? {
                id: employee.mentorId._id,
                name: employee.mentorId.name,
                email: employee.mentorId.email,
                dateOfJoining: employee.mentorId.dateOfJoining,
                profilePhoto: employee.mentorId.profilePhoto
            }
            : null;

        res.status(200).json({
            success: true,
            mentor
        });
    } catch (error) {
        console.error("Get assigned mentor error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch your mentor"
        });
    }
};

const getMyOnboardingChecklist = async (req, res) => {
    try {
        const employee = await User.findById(req.user._id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        await ensureOnboardingChecklist(employee);

        res.status(200).json({
            success: true,
            checklist: employee.onboardingChecklist
        });
    } catch (error) {
        console.error("Get onboarding checklist error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch your onboarding checklist"
        });
    }
};

const updateMyOnboardingChecklistItem = async (req, res) => {
    try {
        const { completed } = req.body;

        if (typeof completed !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "Checklist completion must be true or false"
            });
        }

        const employee = await User.findById(req.user._id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        await ensureOnboardingChecklist(employee);

        const item = employee.onboardingChecklist.find(
            (checklistItem) => checklistItem.key === req.params.key
        );

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Checklist item not found"
            });
        }

        item.completed = completed;
        item.completedAt = completed ? new Date() : null;
        await employee.save();

        res.status(200).json({
            success: true,
            checklist: employee.onboardingChecklist
        });
    } catch (error) {
        console.error("Update onboarding checklist error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update onboarding checklist"
        });
    }
};

const getEmployeeOnboardingChecklist = async (req, res) => {
    try {
        const employee = await User.findOne({
            _id: req.params.id,
            role: "employee"
        }).select("-password");

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        await ensureOnboardingChecklist(employee);

        res.status(200).json({
            success: true,
            checklist: employee.onboardingChecklist
        });
    } catch (error) {
        console.error("Get employee onboarding checklist error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch employee onboarding progress"
        });
    }
};


module.exports = {
    createEmployee,
    getEmployees,
    getEligibleMentors,
    assignMentor,
    getMyMentor,
    getMyOnboardingChecklist,
    updateMyOnboardingChecklistItem,
    getEmployeeOnboardingChecklist
};