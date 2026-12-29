const multer = require("multer");

const MIME_TYPES = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp"
};

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 2 * 1024 * 1024,
        files: 1
    },
    fileFilter: (req, file, callback) => {
        if (!MIME_TYPES[file.mimetype]) {
            callback(new Error("Photo must be a JPEG, PNG, or WebP image."));
            return;
        }

        callback(null, true);
    }
});

const uploadEmployeePhoto = upload.single("photo");

const handleEmployeePhotoUploadError = (error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        const message = error.code === "LIMIT_FILE_SIZE"
            ? "Photo must be 2 MB or smaller."
            : "Unable to upload the selected photo.";

        return res.status(400).json({
            success: false,
            message
        });
    }

    if (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    return next();
};

const getImageExtension = (buffer) => {
    if (!Buffer.isBuffer(buffer)) {
        return null;
    }

    if (
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff
    ) {
        return "jpg";
    }

    if (
        buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(
            Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
        )
    ) {
        return "png";
    }

    if (
        buffer.length >= 12 &&
        buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP"
    ) {
        return "webp";
    }

    return null;
};

const getExtensionForMimeType = (mimeType) => MIME_TYPES[mimeType] || null;

module.exports = {
    uploadEmployeePhoto,
    handleEmployeePhotoUploadError,
    getImageExtension,
    getExtensionForMimeType
};
