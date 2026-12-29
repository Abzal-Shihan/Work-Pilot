import { useState } from "react";
import { getAssetUrl } from "../../services/api";

import "./profileAvatar.css";

function ProfileAvatar({ name, photoUrl, className = "" }) {
    const [imageFailed, setImageFailed] = useState(false);
    const imageUrl = photoUrl ? getAssetUrl(photoUrl) : "";

    return (
        <div
            className={`profile-avatar ${className}`.trim()}
            role="img"
            aria-label={`${name || "User"} profile`}
        >
            {imageUrl && !imageFailed ? (
                <img
                    src={imageUrl}
                    alt=""
                    onError={() => setImageFailed(true)}
                />
            ) : (
                <span aria-hidden="true">
                    {name?.trim()?.charAt(0).toUpperCase() || "?"}
                </span>
            )}
        </div>
    );
}

export default ProfileAvatar;
