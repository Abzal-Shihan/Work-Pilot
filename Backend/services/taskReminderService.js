const Task = require("../models/Task");
const {
    createAndSendNotification
} = require("../socket/notificationService");

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;
const REMINDER_INTERVAL = 15 * 60 * 1000;
let sweepRunning = false;

const getTaskReminderStage = (task, now = new Date()) => {
    if (
        !task ||
        !task.dueDate ||
        ["completed", "submitted"].includes(task.status)
    ) {
        return null;
    }

    const dueDate = new Date(task.dueDate);

    if (Number.isNaN(dueDate.getTime()) || Number.isNaN(now.getTime())) {
        return null;
    }

    const startOfToday = Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate()
    );
    const dueDay = Date.UTC(
        dueDate.getUTCFullYear(),
        dueDate.getUTCMonth(),
        dueDate.getUTCDate()
    );

    if (dueDay === startOfToday) {
        return "due-date";
    }

    if (dueDay === startOfToday + DAY_IN_MILLISECONDS) {
        return "day-before";
    }

    return null;
};

const runTaskReminderSweep = async () => {
    if (sweepRunning) {
        return;
    }

    sweepRunning = true;

    try {
        const now = new Date();
        const todayStart = new Date(Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth(),
            now.getUTCDate()
        ));
        const dayAfterTomorrow = new Date(
            todayStart.getTime() + 2 * DAY_IN_MILLISECONDS
        );

        const tasks = await Task.find({
            status: { $nin: ["completed", "submitted"] },
            dueDate: {
                $gte: todayStart,
                $lt: dayAfterTomorrow
            }
        })
            .populate("assignedTo", "isActive")
            .select("_id title dueDate status assignedTo remindersSent");

        for (const task of tasks) {
            if (!task.assignedTo?.isActive) {
                continue;
            }

            const reminderStage = getTaskReminderStage(task, now);

            if (!reminderStage) {
                continue;
            }

            const claimedTask = await Task.findOneAndUpdate(
                {
                    _id: task._id,
                    status: { $nin: ["completed", "submitted"] },
                    remindersSent: { $ne: reminderStage }
                },
                {
                    $addToSet: { remindersSent: reminderStage }
                },
                { new: true }
            );

            if (!claimedTask) {
                continue;
            }

            const dueLabel = reminderStage === "day-before"
                ? "tomorrow"
                : "today";

            try {
                await createAndSendNotification({
                    recipient: task.assignedTo._id,
                    type: "task-reminder",
                    reminderStage,
                    message: `Reminder: "${task.title}" is due ${dueLabel}.`,
                    relatedTask: task._id
                });
            } catch (error) {
                await Task.updateOne(
                    {
                        _id: task._id,
                        remindersSent: reminderStage
                    },
                    {
                        $pull: { remindersSent: reminderStage }
                    }
                );

                console.error(
                    `Task reminder failed for task ${task._id}:`,
                    error.message
                );
            }
        }
    } catch (error) {
        console.error("Task reminder sweep failed:", error);
    } finally {
        sweepRunning = false;
    }
};

const startTaskReminderScheduler = () => {
    runTaskReminderSweep();
    return setInterval(runTaskReminderSweep, REMINDER_INTERVAL);
};

module.exports = {
    getTaskReminderStage,
    runTaskReminderSweep,
    startTaskReminderScheduler
};
