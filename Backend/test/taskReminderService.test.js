const test = require("node:test");
const assert = require("node:assert/strict");
const { getTaskReminderStage } = require("../services/taskReminderService");

const today = new Date("2026-12-28T11:00:00.000Z");

test("schedules a reminder the day before a task is due", () => {
    assert.equal(
        getTaskReminderStage(
            { dueDate: "2026-12-29T00:00:00.000Z", status: "pending" },
            today
        ),
        "day-before"
    );
});

test("schedules a reminder on the task due date", () => {
    assert.equal(
        getTaskReminderStage(
            { dueDate: "2026-12-28T00:00:00.000Z", status: "in-progress" },
            today
        ),
        "due-date"
    );
});

test("does not remind for distant, submitted, or completed tasks", () => {
    assert.equal(
        getTaskReminderStage(
            { dueDate: "2026-12-30T00:00:00.000Z", status: "pending" },
            today
        ),
        null
    );
    assert.equal(
        getTaskReminderStage(
            { dueDate: "2026-12-28T00:00:00.000Z", status: "submitted" },
            today
        ),
        null
    );
    assert.equal(
        getTaskReminderStage(
            { dueDate: "2026-12-28T00:00:00.000Z", status: "completed" },
            today
        ),
        null
    );
});
