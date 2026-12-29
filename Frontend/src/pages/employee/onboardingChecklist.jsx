import { useEffect, useState } from "react";
import { CheckCircle2, ClipboardCheck, ListChecks } from "lucide-react";
import API from "../../services/api";

import "./onboardingChecklist.css";

function OnboardingChecklist() {
    const [checklist, setChecklist] = useState([]);
    const [loading, setLoading] = useState(true);
    const [savingKey, setSavingKey] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        API.get("/employees/me/onboarding")
            .then((response) => {
                if (!active) return;

                setChecklist(response.data.checklist || []);
                setError("");
            })
            .catch((requestError) => {
                if (!active) return;

                setError(
                    requestError.response?.data?.message ||
                    "Unable to load your onboarding checklist."
                );
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, []);

    const updateChecklistItem = async (item, completed) => {
        try {
            setSavingKey(item.key);
            setError("");

            const response = await API.patch(
                `/employees/me/onboarding/${item.key}`,
                { completed }
            );

            setChecklist(response.data.checklist || []);
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                "Unable to update this checklist item."
            );
        } finally {
            setSavingKey("");
        }
    };

    const completedCount = checklist.filter((item) => item.completed).length;
    const completionPercentage = checklist.length
        ? Math.round((completedCount / checklist.length) * 100)
        : 0;

    if (loading) {
        return (
            <div className="onboarding-loading" role="status">
                Loading your onboarding checklist...
            </div>
        );
    }

    return (
        <div className="onboarding-page">
            <header className="onboarding-heading">
                <div>
                    <span className="onboarding-label">GETTING STARTED</span>
                    <h1>Your onboarding checklist</h1>
                    <p>Work through these steps as you settle into your role.</p>
                </div>
                <div className="onboarding-heading-icon" aria-hidden="true">
                    <ClipboardCheck size={27} />
                </div>
            </header>

            {error && (
                <div className="onboarding-error" role="alert">
                    {error}
                </div>
            )}

            <section className="onboarding-progress" aria-label="Checklist progress">
                <div className="onboarding-progress-top">
                    <div>
                        <strong>Your progress</strong>
                        <span>{completedCount} of {checklist.length} steps complete</span>
                    </div>
                    <strong>{completionPercentage}%</strong>
                </div>
                <progress
                    value={completionPercentage}
                    max="100"
                    aria-label={`${completionPercentage}% complete`}
                />
            </section>

            <section className="onboarding-steps">
                <div className="onboarding-steps-heading">
                    <ListChecks size={20} />
                    <h2>Getting settled</h2>
                </div>

                {checklist.length === 0 ? (
                    <p className="onboarding-empty">
                        Your onboarding checklist is not available yet. Refresh to try again.
                    </p>
                ) : (
                    checklist.map((item) => (
                        <label
                            className={`onboarding-step ${item.completed ? "completed" : ""}`}
                            key={item.key}
                        >
                            <input
                                type="checkbox"
                                checked={item.completed}
                                disabled={Boolean(savingKey)}
                                onChange={(event) =>
                                    updateChecklistItem(item, event.target.checked)
                                }
                            />
                            <span className="onboarding-step-text">
                                <strong>{item.title}</strong>
                                {item.completed && item.completedAt && (
                                    <span>
                                        Completed {new Date(item.completedAt).toLocaleDateString()}
                                    </span>
                                )}
                            </span>
                            {item.completed && (
                                <CheckCircle2
                                    className="onboarding-step-check"
                                    size={20}
                                    aria-hidden="true"
                                />
                            )}
                        </label>
                    ))
                )}
            </section>
        </div>
    );
}

export default OnboardingChecklist;
