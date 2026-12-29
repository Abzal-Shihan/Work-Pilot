import { useEffect, useState } from "react";
import {
    UserCheck,
    Users,
    RefreshCw,
    CheckCircle2,
    UserPlus
} from "lucide-react";

import API from "../../services/api";
import AnimatedButton from "../../components/common/animatedButton";
import { Reveal } from "../../components/common/animatedComponents";
import ProfileAvatar from "../../components/common/profileAvatar";

import "./Mentors.css";

const getEntityId = (entity) => entity?._id || entity?.id;

function Mentors() {
    const [employees, setEmployees] = useState([]);
    const [mentors, setMentors] = useState([]);
    const [assignments, setAssignments] = useState({});
    const [loading, setLoading] = useState(true);
    const [savingId, setSavingId] = useState(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [employeeResponse, mentorResponse] = await Promise.all([
                API.get("/employees"),
                API.get("/employees/eligible-mentors")
            ]);

            const employeeList =
                employeeResponse.data.employees || [];

            const mentorList =
                mentorResponse.data.mentors ||
                mentorResponse.data.eligibleMentors ||
                [];

            setEmployees(employeeList);
            setMentors(mentorList);

            const initialAssignments = {};

            employeeList.forEach(employee => {
                if (employee.mentorId) {
                    initialAssignments[getEntityId(employee)] =
                        typeof employee.mentorId === "object"
                            ? getEntityId(employee.mentorId)
                            : employee.mentorId;
                }
            });

            setAssignments(initialAssignments);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load mentor information."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const getEligibilityDate = (dateOfJoining) => {
        const date = new Date(dateOfJoining);
        const result = new Date(date);

        const originalDay = date.getDate();

        result.setDate(1);
        result.setMonth(result.getMonth() + 6);

        const lastDay = new Date(
            result.getFullYear(),
            result.getMonth() + 1,
            0
        ).getDate();

        result.setDate(Math.min(originalDay, lastDay));

        return result;
    };

    const isNewEmployee = (employee) => {
        if (!employee.dateOfJoining) return false;

        return new Date() <
            getEligibilityDate(employee.dateOfJoining);
    };

    const newEmployees = employees.filter(isNewEmployee);

    const assignedCount = newEmployees.filter(
        employee => employee.mentorId
    ).length;

    const handleAssignment = async (employeeId) => {
        const mentorId = assignments[employeeId];

        if (!mentorId) {
            setError("Please select a mentor first.");
            return;
        }

        try {
            setSavingId(employeeId);
            setError("");
            setMessage("");

            const response = await API.post(
                "/employees/assign-mentor",
                {
                    employeeId,
                    mentorId
                }
            );

            setMessage(
                response.data.message ||
                "Mentor assigned successfully."
            );

            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to assign mentor."
            );
        } finally {
            setSavingId(null);
        }
    };

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="loader-spinner"></div>
                <p>Loading mentor management...</p>
            </div>
        );
    }

    return (
        <div className="mentors-page">

            <Reveal>
                <div className="mentors-heading">
                    <div>
                        <span className="dashboard-eyebrow">
                            EMPLOYEE DEVELOPMENT
                        </span>

                        <h1>Mentor Management</h1>

                        <p>
                            Connect new employees with experienced mentors.
                        </p>
                    </div>

                    <button
                        className="refresh-button"
                        onClick={loadData}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>
            </Reveal>

            {message && (
                <div className="mentor-success">
                    <CheckCircle2 size={17} />
                    {message}
                </div>
            )}

            {error && (
                <div className="dashboard-error">
                    {error}
                </div>
            )}

            <div className="mentor-stats-grid">

                <div className="mentor-stat-card">
                    <div className="mentor-stat-icon purple">
                        <Users size={22} />
                    </div>

                    <div>
                        <h2>{newEmployees.length}</h2>
                        <p>New Employees</p>
                    </div>
                </div>

                <div className="mentor-stat-card">
                    <div className="mentor-stat-icon green">
                        <UserCheck size={22} />
                    </div>

                    <div>
                        <h2>{mentors.length}</h2>
                        <p>Eligible Mentors</p>
                    </div>
                </div>

                <div className="mentor-stat-card">
                    <div className="mentor-stat-icon orange">
                        <UserPlus size={22} />
                    </div>

                    <div>
                        <h2>{assignedCount}</h2>
                        <p>Assigned Mentors</p>
                    </div>
                </div>

                <div className="mentor-stat-card">
                    <div className="mentor-stat-icon red">
                        <Users size={22} />
                    </div>

                    <div>
                        <h2>{newEmployees.length - assignedCount}</h2>
                        <p>Awaiting Mentor</p>
                    </div>
                </div>

            </div>

            <Reveal>
                <section className="mentor-assignment-panel">

                    <div className="mentor-panel-heading">
                        <div>
                            <h2>Mentor Assignments</h2>
                            <p>
                                Assign eligible employees to new employees.
                            </p>
                        </div>
                    </div>

                    {newEmployees.length === 0 ? (
                        <div className="mentor-empty">
                            <Users size={35} />
                            <p>No new employees currently need onboarding.</p>
                        </div>
                    ) : mentors.length === 0 ? (
                        <div className="mentor-empty">
                            <UserCheck size={35} />
                            <p>No eligible mentors are currently available.</p>
                        </div>
                    ) : (
                        <div className="mentor-assignment-list">

                            {newEmployees.map(employee => {
                                const employeeId = getEntityId(employee);
                                const currentMentorId =
                                    typeof employee.mentorId === "object"
                                        ? getEntityId(employee.mentorId)
                                        : employee.mentorId;

                                const selectedMentorId =
                                    assignments[employeeId] || "";

                                const hasMentor = Boolean(currentMentorId);

                                return (
                                    <div
                                        className="mentor-assignment-item"
                                        key={employeeId || employee.email}
                                    >

                                        <div className="mentee-profile">
                                            <ProfileAvatar
                                                name={employee.name}
                                                photoUrl={employee.profilePhoto}
                                                className="mentee-avatar"
                                            />

                                            <div>
                                                <strong>{employee.name}</strong>
                                                <span>{employee.email}</span>
                                                <small>New employee</small>
                                            </div>
                                        </div>

                                        <div className="mentor-select-area">

                                            <label>
                                                {hasMentor
                                                    ? "Assigned Mentor"
                                                    : "Select Mentor"}
                                            </label>

                                            <select
                                                value={selectedMentorId}
                                                onChange={(e) =>
                                                    setAssignments({
                                                        ...assignments,
                                                        [employeeId]: e.target.value
                                                    })
                                                }
                                            >
                                                <option value="">
                                                    Choose a mentor
                                                </option>

                                                {mentors
                                                    .filter(mentor =>
                                                        getEntityId(mentor) !== employeeId
                                                    )
                                                    .map(mentor => {
                                                        const mentorId = getEntityId(mentor);

                                                        return (
                                                            <option
                                                                key={mentorId || mentor.email}
                                                                value={mentorId}
                                                            >
                                                                {mentor.name}
                                                            </option>
                                                        );
                                                    })}
                                            </select>

                                        </div>

                                        <AnimatedButton
                                            className="assign-mentor-button"
                                            disabled={
                                                !selectedMentorId ||
                                                selectedMentorId === currentMentorId ||
                                                savingId === employeeId
                                            }
                                            onClick={() =>
                                                handleAssignment(employeeId)
                                            }
                                        >
                                            {savingId === employeeId
                                                ? "Saving..."
                                                : hasMentor
                                                    ? "Change Mentor"
                                                    : "Assign Mentor"}
                                        </AnimatedButton>

                                    </div>
                                );
                            })}

                        </div>
                    )}

                </section>
            </Reveal>

            <Reveal>
                <section className="eligible-mentors-panel">

                    <div className="mentor-panel-heading">
                        <div>
                            <h2>Eligible Mentors</h2>
                            <p>
                                Employees who have completed six months of service.
                            </p>
                        </div>
                    </div>

                    <div className="eligible-mentor-grid">

                        {mentors.map(mentor => (
                            <div
                                className="eligible-mentor-card"
                                key={getEntityId(mentor) || mentor.email}
                            >
                                <ProfileAvatar
                                    name={mentor.name}
                                    photoUrl={mentor.profilePhoto}
                                    className="eligible-mentor-avatar"
                                />

                                <div>
                                    <strong>{mentor.name}</strong>
                                    <span>{mentor.email}</span>
                                </div>

                                <span className="eligible-badge">
                                    Eligible
                                </span>
                            </div>
                        ))}

                    </div>

                </section>
            </Reveal>

        </div>
    );
}

export default Mentors;