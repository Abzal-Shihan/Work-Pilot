import { useEffect, useRef, useState } from "react";
import {
    Users,
    UserPlus,
    Search,
    RefreshCw,
    X,
    CheckCircle2
} from "lucide-react";

import API from "../../services/api";
import AnimatedButton from "../../components/common/animatedButton";
import { Reveal } from "../../components/common/animatedComponents";
import ProfileAvatar from "../../components/common/profileAvatar";

import "./Employees.css";

function Employees() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [photo, setPhoto] = useState(null);
    const [photoPreview, setPhotoPreview] = useState("");
    const photoInputRef = useRef(null);

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        dateOfJoining: ""
    });

    const loadEmployees = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/employees");

            setEmployees(response.data.employees || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load employees."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadEmployees();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handlePhotoChange = (event) => {
        const selectedPhoto = event.target.files?.[0] || null;

        setError("");

        if (selectedPhoto && selectedPhoto.size > 2 * 1024 * 1024) {
            setPhoto(null);
            setPhotoPreview("");
            event.target.value = "";
            setError("Photo must be 2 MB or smaller.");
            return;
        }

        setPhoto(selectedPhoto);

        if (!selectedPhoto) {
            setPhotoPreview("");
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            setPhotoPreview(
                typeof reader.result === "string" ? reader.result : ""
            );
        };
        reader.onerror = () => {
            setPhotoPreview("");
            setError("Could not preview the selected photo.");
        };
        reader.readAsDataURL(selectedPhoto);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const employeeData = new FormData();

            Object.entries(form).forEach(([key, value]) => {
                employeeData.append(key, value);
            });

            if (photo) {
                employeeData.append("photo", photo);
            }

            const response = await API.post("/employees", employeeData, {
                headers: {
                    "Content-Type": "multipart/form-data"
                }
            });

            setMessage(
                response.data.message || "Employee created successfully."
            );

            setForm({
                name: "",
                email: "",
                password: "",
                dateOfJoining: ""
            });
            setPhoto(null);
            setPhotoPreview("");
            if (photoInputRef.current) {
                photoInputRef.current.value = "";
            }

            setShowForm(false);
            await loadEmployees();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create employee."
            );
        } finally {
            setSaving(false);
        }
    };

    const filteredEmployees = employees.filter(employee => {
        const searchValue = search.toLowerCase();

        return (
            employee.name?.toLowerCase().includes(searchValue) ||
            employee.email?.toLowerCase().includes(searchValue)
        );
    });

    return (
        <div className="employees-page">

            <Reveal>
                <div className="employees-heading">

                    <div>
                        <span className="dashboard-eyebrow">
                            ORGANISATION
                        </span>

                        <h1>Employees</h1>

                        <p>
                            Manage your employees and their information.
                        </p>
                    </div>

                    <AnimatedButton
                        className="add-employee-button"
                        onClick={() => {
                            setShowForm(!showForm);
                            setError("");
                            setMessage("");
                        }}
                    >
                        {showForm ? <X size={17} /> : <UserPlus size={17} />}
                        {showForm ? "Close Form" : "Add Employee"}
                    </AnimatedButton>

                </div>
            </Reveal>

            {message && (
                <div className="employee-success">
                    <CheckCircle2 size={17} />
                    {message}
                </div>
            )}

            {error && (
                <div className="dashboard-error">
                    {error}
                </div>
            )}

            {showForm && (
                <Reveal>
                    <div className="employee-form-card">

                        <h2>Add New Employee</h2>

                        <p>Create an employee account.</p>

                        <form onSubmit={handleSubmit}>

                            <div className="employee-form-grid">

                                <div className="form-group">
                                    <label>Full Name</label>
                                    <input
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="Enter full name"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Email Address</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="employee@example.com"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Temporary Password</label>
                                    <input
                                        type="password"
                                        name="password"
                                        value={form.password}
                                        onChange={handleChange}
                                        placeholder="Create a password"
                                        minLength={6}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Date of Joining</label>
                                    <input
                                        type="date"
                                        name="dateOfJoining"
                                        value={form.dateOfJoining}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                            </div>

                            <div className="employee-photo-upload">
                                <div className="employee-photo-preview">
                                    <ProfileAvatar
                                        name={form.name}
                                        photoUrl={photoPreview}
                                        className="employee-photo-avatar"
                                    />
                                </div>

                                <div className="employee-photo-input">
                                    <label htmlFor="employee-photo">
                                        Profile photo <span>(optional)</span>
                                    </label>
                                    <input
                                        id="employee-photo"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        ref={photoInputRef}
                                        onChange={handlePhotoChange}
                                    />
                                    <small>JPEG, PNG, or WebP. Maximum 2 MB.</small>
                                    {photo && (
                                        <button
                                            type="button"
                                            className="remove-employee-photo"
                                            onClick={() => {
                                                setPhoto(null);
                                                setPhotoPreview("");
                                                if (photoInputRef.current) {
                                                    photoInputRef.current.value = "";
                                                }
                                            }}
                                        >
                                            Remove photo
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="employee-form-actions">

                                <button
                                    type="button"
                                    className="cancel-button"
                                    onClick={() => setShowForm(false)}
                                >
                                    Cancel
                                </button>

                                <AnimatedButton
                                    type="submit"
                                    className="submit-employee-button"
                                    disabled={saving}
                                >
                                    {saving ? "Creating..." : "Create Employee"}
                                </AnimatedButton>

                            </div>

                        </form>

                    </div>
                </Reveal>
            )}

            <Reveal>
                <div className="employee-list-card">

                    <div className="employee-list-heading">

                        <div>
                            <h2>All Employees</h2>
                            <p>{employees.length} employees registered</p>
                        </div>

                        <button
                            className="refresh-button"
                            onClick={loadEmployees}
                        >
                            <RefreshCw size={15} />
                            Refresh
                        </button>

                    </div>

                    <div className="employee-search">
                        <Search size={17} />

                        <input
                            type="text"
                            placeholder="Search by employee name or email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    {loading ? (
                        <div className="employees-loading">
                            <div className="loader-spinner"></div>
                            <p>Loading employees...</p>
                        </div>
                    ) : filteredEmployees.length === 0 ? (
                        <div className="employees-empty">
                            <Users size={35} />
                            <p>No employees found.</p>
                        </div>
                    ) : (
                        <div className="employees-table-wrapper">

                            <table className="employees-table">

                                <thead>
                                    <tr>
                                        <th>Employee</th>
                                        <th>Mentor</th>
                                        <th>Date of Joining</th>
                                        <th>Onboarding</th>
                                        <th>Employee Type</th>
                                        <th>Mentor Eligibility</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredEmployees.map(employee => {
                                        const eligible = employee.mentorEligible;

                                        return (
                                            <tr key={employee.id || employee.email}>

                                                <td data-label="Employee">
                                                    <div className="employee-table-profile">

                                                        <ProfileAvatar
                                                            name={employee.name}
                                                            photoUrl={employee.profilePhoto}
                                                            className="employee-avatar"
                                                        />

                                                        <div>
                                                            <strong>{employee.name}</strong>
                                                            <span>{employee.email}</span>
                                                        </div>

                                                    </div>
                                                </td>

                                                <td data-label="Mentor">
                                                    {employee.mentorId?.name || "Not assigned"}
                                                </td>

                                                <td data-label="Date of Joining">
                                                    {employee.dateOfJoining
                                                        ? new Date(employee.dateOfJoining).toLocaleDateString()
                                                        : "—"}
                                                </td>

                                                <td data-label="Onboarding">
                                                    <div
                                                        className="employee-onboarding-progress"
                                                        aria-label={`${employee.onboardingChecklist?.filter(item => item.completed).length || 0} of ${employee.onboardingChecklist?.length || 0} onboarding steps complete`}
                                                    >
                                                        <progress
                                                            value={employee.onboardingChecklist?.filter(item => item.completed).length || 0}
                                                            max={employee.onboardingChecklist?.length || 1}
                                                        />
                                                        <span>
                                                            {employee.onboardingChecklist?.filter(item => item.completed).length || 0}
                                                            /
                                                            {employee.onboardingChecklist?.length || 0}
                                                        </span>
                                                        {employee.onboardingChecklist?.length > 0 && (
                                                            <details className="employee-onboarding-details">
                                                                <summary>View steps</summary>
                                                                <ul>
                                                                    {employee.onboardingChecklist.map(item => (
                                                                        <li key={item.key}>
                                                                            <span aria-hidden="true">
                                                                                {item.completed ? "✓" : "○"}
                                                                            </span>
                                                                            {item.title}
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            </details>
                                                        )}
                                                    </div>
                                                </td>

                                                <td data-label="Employee Type">
                                                    <span className="employee-type-badge">
                                                        {eligible ? "Existing" : "New"}
                                                    </span>
                                                </td>

                                                <td data-label="Mentor Eligibility">
                                                    <span className={
                                                        eligible
                                                            ? "eligibility-yes"
                                                            : "eligibility-no"
                                                    }>
                                                        {eligible
                                                            ? "Eligible"
                                                            : "Not eligible"}
                                                    </span>
                                                </td>

                                                <td data-label="Status">
                                                    <span className={
                                                        employee.isActive === false
                                                            ? "employee-inactive"
                                                            : "employee-active"
                                                    }>
                                                        {employee.isActive === false
                                                            ? "Inactive"
                                                            : "Active"}
                                                    </span>
                                                </td>

                                            </tr>
                                        );
                                    })}
                                </tbody>

                            </table>

                        </div>
                    )}

                </div>
            </Reveal>

        </div>
    );
}

export default Employees;