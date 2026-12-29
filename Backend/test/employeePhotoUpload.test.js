const test = require("node:test");
const assert = require("node:assert/strict");
const {
    getImageExtension,
    getExtensionForMimeType
} = require("../middleware/employeePhotoUpload");

test("recognizes supported image signatures", () => {
    assert.equal(
        getImageExtension(Buffer.from([0xff, 0xd8, 0xff, 0x00])),
        "jpg"
    );
    assert.equal(
        getImageExtension(
            Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
        ),
        "png"
    );
    assert.equal(
        getImageExtension(Buffer.from("RIFFxxxxWEBP", "ascii")),
        "webp"
    );
});

test("rejects unsupported image signatures and mime types", () => {
    assert.equal(getImageExtension(Buffer.from("not an image")), null);
    assert.equal(getExtensionForMimeType("image/svg+xml"), null);
});
